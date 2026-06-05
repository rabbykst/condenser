import { Map, List } from 'immutable';

export const defaultState = Map({
    indexLeftSideAdList: List([]),
    postLeftSideAdList: List([]),
    rightSideAdList: [],
    bottomAdList: List([]),
});

export default function reducer(state = defaultState, action = {}) {
    switch (action.type) {
        default:
            return state;
    }
}
