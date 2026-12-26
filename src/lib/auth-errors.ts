export function authErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);

  if (message.includes("Invalid login credentials")) {
    return "E-mail ou senha incorretos. Confira os dados e tente novamente.";
  }
  if (message.includes("Email not confirmed")) {
    return "Confirme seu e-mail antes de entrar. A mensagem de confirmação foi enviada no cadastro.";
  }
  if (message.includes("User already registered")) {
    return "Este e-mail já possui uma conta. Entre ou recupere sua senha.";
  }
  if (message.includes("Password should be at least")) {
    return "A senha precisa ter pelo menos 8 caracteres.";
  }
  if (message.includes("current_password") || message.includes("Current password")) {
    return "Informe sua senha atual para concluir a alteração.";
  }

  return "Não foi possível concluir agora. Verifique sua conexão e tente novamente.";
}
