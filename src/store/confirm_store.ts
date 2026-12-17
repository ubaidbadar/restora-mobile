import type ConfirmOptions from '@/types/confirm_options';
import type ConfirmRequest from '@/types/confirm_request';
import useAuthStore from './auth_store';
import createStore from './create_store';

interface ConfirmState {
  request: ConfirmRequest | null;
  decision: boolean | undefined;
  open: (options: ConfirmOptions, resolve: ConfirmRequest['resolve']) => void;
  decide: (request: ConfirmRequest, confirmed: boolean) => void;
  complete: (request: ConfirmRequest) => void;
}

let nextId = 0;

const context = () => {
  const me = useAuthStore.getState().me;
  return JSON.stringify([me?.user.id, me?.mode, me?.workplace?.restaurant._id, me?.workplace?.branch?._id]);
};

/** One confirmation at a time. The first decision wins; resolve only after its sheet has been removed. */
const useConfirmStore = createStore<ConfirmState>((set, get) => ({
  request: null,
  decision: undefined,
  open(options, resolve) {
    if (get().request) return resolve(false);
    set({ request: { ...options, id: ++nextId, context: context(), resolve }, decision: undefined });
  },
  decide(request, confirmed) {
    if (get().request !== request || get().decision !== undefined) return;
    set({ decision: confirmed && request.context === context() });
  },
  complete(request) {
    const { decision } = get();
    if (get().request !== request || decision === undefined) return;
    set({ request: null, decision: undefined });
    request.resolve(decision && request.context === context());
  },
}));

// A pending action is only valid in the account and workplace where it was requested.
useAuthStore.subscribe(() => {
  const { request } = useConfirmStore.getState();
  if (request && request.context !== context()) useConfirmStore.setState({ decision: false });
});

export default useConfirmStore;
