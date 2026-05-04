// src/store.ts أو src/state.ts
import { createStore } from 'redux';

const initialState = {
  sidebarShow: true,
  sidebarUnfoldable: false,
    theme: 'light'
};

function reducer(state = initialState, action: any) {
  switch (action.type) {
    case 'set':
      return { ...state, ...action };
    default:
      return state;
  }
}

export const store = createStore(reducer);

// 🟢 هنا بنعرف RootState Type
export type RootState = ReturnType<typeof store.getState>;
