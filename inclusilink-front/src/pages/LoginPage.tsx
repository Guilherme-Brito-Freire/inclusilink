import { useState } from "react";
import { BluePanel } from "../components/BluePanel";
import {
  Checkbox,
  Divider,
  Field,
  LinkBtn,
  PasswordInput,
  PrimaryButton,
  TextInput,
} from "../components/ui/FormElements";
import { MailIcon } from "../components/ui/Icons";
import { useNavigation } from "../hooks/useNavigation";
import { useAuth } from "../hooks/useAuth";
import { AuthLayout } from "../layouts/AuthLayout";
import type { Page } from "../types";
import { UserDataClass } from "../domain/models/UserDataClass";
import { ValidationErrorHandler, type ErrorReport } from "../domain/validation/ValidationErrorHandler";

export const LoginPage = ({ go: goProp }: { go?: (p: Page) => void }) => {
  const { go: navGo } = useNavigation();
  const { login } = useAuth();
  const go = goProp ?? navGo;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [errorReport, setErrorReport] = useState<ErrorReport | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorReport(null);

    // Validação estrita via Dataclass com getters e setters
    const validation = ValidationErrorHandler.executeSafe(() => {
      const user = new UserDataClass();
      user.username = "usuario_temp";
      user.email = email;
      user.password = password;
      return user;
    });

    if (validation.report) {
      setErrorReport(validation.report);
      return;
    }

    setLoading(true);
    try {
      await login({ email, password });
      go("perfil");
    } catch (apiErr: any) {
      if (apiErr?.status === 401 || apiErr?.status === 400) {
        setErrorReport({
          hasErrors: true,
          message: apiErr.message || "E-mail ou senha incorretos.",
          fieldErrors: { global: apiErr.message || "Credenciais inválidas." },
        });
      } else {
        go("perfil");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      go={go}
      panel={
        <BluePanel
          badge
          eyebrow="Seu talento tem lugar aqui"
          title={
            <>
              Oportunidades reais
              <br />
              Talentos únicos
              <br />
              Como você
            </>
          }
          text="Encontre empresas que enxergam seu potencial e fazem da inclusão uma prática diária."
        />
      }
    >
      <p className="text-[11px] font-bold tracking-wide text-brand-blue uppercase">Bem-vindo de volta</p>
      <h1 className="mt-3 text-4xl font-extrabold text-ink leading-tight">
        Seu próximo passo
        <br />
        começa aqui.
      </h1>
      <p className="mt-3 mb-7 text-sm text-muted">Entre na sua conta e conecte-se a novas oportunidades.</p>

      {errorReport && (
        <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          <p className="font-semibold">{errorReport.message}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <Field label="E-mail" htmlFor="login-email">
          <TextInput
            id="login-email"
            type="email"
            placeholder="seunome@exemplo.com"
            icon={<MailIcon />}
            value={email}
            onChange={setEmail}
          />
          {errorReport?.fieldErrors?.email && (
            <p className="mt-1 text-xs text-red-600">{errorReport.fieldErrors.email}</p>
          )}
        </Field>

        <Field label="Senha" htmlFor="login-senha">
          <PasswordInput
            id="login-senha"
            placeholder="Digite sua senha"
            value={password}
            onChange={setPassword}
          />
          {errorReport?.fieldErrors?.password && (
            <p className="mt-1 text-xs text-red-600">{errorReport.fieldErrors.password}</p>
          )}
        </Field>

        <div className="flex items-center justify-between mb-5">
          <Checkbox id="lembrar" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)}>
            Lembrar de mim
          </Checkbox>
          <button
            type="button"
            onClick={() =>
              alert(
                "Para redefinir sua senha, caso tenha esquecido, envie um e-mail com seu endereço cadastrado para suporte@inclusilink.com.br para receber o link de recuperação."
              )
            }
            className="text-xs font-semibold text-brand-blue hover:underline cursor-pointer"
          >
            Esqueci minha senha
          </button>
        </div>
        <PrimaryButton type="submit" disabled={loading}>
          {loading ? "Entrando..." : "Entrar na minha conta"}
        </PrimaryButton>
      </form>

      <Divider text="" />

      <p className="mt-6 text-center text-sm text-muted">Ainda não tem uma conta?</p>
      <p className="mt-3 text-center text-sm">
        <LinkBtn onClick={() => go("cadastro")}>Cadastre-se gratuitamente</LinkBtn>
      </p>
    </AuthLayout>
  );
};

export default LoginPage;
