type LogoutDependencies = {
  cancelQueries: () => Promise<unknown>;
  clearCache: () => void;
  signOut: () => Promise<{ error: unknown }>;
  navigate: () => Promise<unknown>;
};

export async function performLogout(actions: LogoutDependencies): Promise<void> {
  await actions.cancelQueries();
  actions.clearCache();
  const { error } = await actions.signOut();
  if (error)
    throw new Error("Não foi possível sair da conta. Verifique sua conexão e tente novamente.");
  await actions.navigate();
}

export function canResetPassword(recovery: boolean, verifiedSession: boolean): boolean {
  return recovery && verifiedSession;
}
