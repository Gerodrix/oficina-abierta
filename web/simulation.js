// Modelo didáctico. No usa red, credenciales ni el almacenamiento del tablero.
export function initial() {
  return { version: 1, approved: null, status: 'draft', attempts: 0 };
}

export function transition(state, action) {
  if (state.status === 'review' || state.status === 'confirmed') return state;
  switch (action) {
    case 'approve':
      return { ...state, approved: state.version, status: 'approved' };
    case 'edit':
      return {
        ...state, version: state.version + 1, approved: null,
        status: state.approved === null ? 'draft' : 'changed'
      };
    case 'missing':
    case 'receipt':
      if (state.approved !== state.version) return state;
      return {
        ...state, approved: null, attempts: state.attempts + 1,
        status: action === 'missing' ? 'review' : 'confirmed'
      };
    default:
      return state;
  }
}
