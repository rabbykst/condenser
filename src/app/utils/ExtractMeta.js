import { extractBodySummary, extractImageLink } from 'app/utils/ExtractContent';
import { objAccessor } from 'app/utils/Accessors';
import { makeCanonicalLink } from 'app/utils/CanonicalLinker.js';

const site_desc =
    'Communities without borders. A social network owned and operated by its users, powered by WEMDI.';

function addSiteMeta(metas) {
    metas.push({ title: 'WemdiCoin' });
    metas.push({ name: 'description', content: site_desc });
    metas.push({ property: 'og:type', content: 'website' });
    metas.push({ property: 'og:site_name', content: 'WemdiCoin' });
    metas.push({ property: 'og:title', content: 'WemdiCoin' });
    metas.push({ property: 'og:description', content: site_desc });
    metas.push({
        property: 'og:image',
        content: 'https://wemdicoin.com/images/wemdicoin.png',
    });
    metas.push({ property: 'fb:app_id', content: $STM_Config.fb_app });
    metas.push({ name: 'twitter:card', content: 'summary' });
    metas.push({ name: 'twitter:site', content: '@wemdicoin' });
    metas.push({ name: 'twitter:title', content: '#WemdiCoin' });
    metas.push({ name: 'twitter:description', site_desc });
    metas.push({
        name: 'twitter:image',
        content: 'https://wemdicoin.com/images/wemdicoin.png',
    });
}

function addPostMeta(metas, content, profile, store) {
    const state = store.getState();
    const site_domain = state.app.get('site_domain')
        ? state.app.get('site_domain')
        : 'wemdicoin.com';
    const profile_image = `https://${site_domain}/avatar/${content.author}`;
    const { category, created, body, json_metadata } = content;
    const isReply = content.depth > 0;

    const title = content.title + ' — WemdiCoin';
    const desc = extractBodySummary(body, isReply) + ' by ' + content.author;
    const image_link = extractImageLink(json_metadata, body);

    const canonicalUrl = makeCanonicalLink(content, json_metadata);
    const localUrl = makeCanonicalLink(content, null);
    const image = image_link || profile_image;
    let card_type = 'summary_large_image';
    if (!image_link && profile_image) {
        card_type = 'summary';
    }

    // Standard meta
    metas.push({ title });
    metas.push({ canonical: canonicalUrl });
    metas.push({ name: 'description', content: desc });

    // Open Graph data
    metas.push({ name: 'og:title', content: title });
    metas.push({ name: 'og:type', content: 'article' });
    metas.push({ name: 'og:url', content: localUrl });
    metas.push({
        name: 'og:image',
        content: image || `https://${site_domain}/images/wemdicoin.png`,
    });
    metas.push({ name: 'og:description', content: desc });
    metas.push({ name: 'og:site_name', content: 'WemdiCoin' });
    metas.push({ name: 'fb:app_id', content: $STM_Config.fb_app });
    metas.push({ name: 'article:tag', content: category });
    metas.push({
        name: 'article:published_time',
        content: created,
    });

    // Twitter card data
    metas.push({
        name: 'twitter:card',
        content: card_type,
    });
    metas.push({ name: 'twitter:site', content: '@wemdicoin' });
    metas.push({ name: 'twitter:title', content: title });
    metas.push({ name: 'twitter:description', content: desc });
    metas.push({
        name: 'twitter:image',
        content:
            image || `https://${site_domain}/images/wemdicoin-twshare-2.png`,
    });
}

function addAccountMeta(metas, accountname, profile) {
    let { name, about, profile_image } = profile;

    name = name || accountname;
    about = about || 'WemdiCoin: Communities Without Borders.';
    profile_image =
        profile_image || 'https://wemdicoin.com/images/wemdicoin-twshare-2.png';

    // Set profile tags
    const title = `@${accountname}`;
    const desc = `The latest posts from ${name}. Follow me at @${
        accountname
    }. ${about}`;

    // Standard meta
    metas.push({ name: 'description', content: desc });

    // Twitter card data
    metas.push({ name: 'twitter:card', content: 'summary' });
    metas.push({ name: 'twitter:site', content: '@wemdicoin' });
    metas.push({ name: 'twitter:title', content: title });
    metas.push({ name: 'twitter:description', content: desc });
    metas.push({ name: 'twitter:image', content: profile_image });
}

function readProfile(chain_data, account) {
    const profiles = chain_data.profiles;
    if (!chain_data.profiles[account]) return {};
    return chain_data.profiles[account]['metadata']['profile'];
}

export default function extractMeta(chain_data, rp, store) {
    let username;
    let content;
    if (rp.username && rp.slug) {
        // post
        const obj = chain_data.content[`${rp.username}/${rp.slug}`];
        content = obj && obj.id !== '0.0.0' ? obj : null;
        username = content ? content.author : null;
    } else if (rp.accountname) {
        // user profile root
        username = rp.accountname;
    }

    const profile = username ? readProfile(chain_data, username) : null;

    const metas = [];
    if (content) {
        addPostMeta(metas, content, profile, store);
    } else if (username) {
        addAccountMeta(metas, username, profile);
    } else {
        addSiteMeta(metas);
    }

    return metas;
}
