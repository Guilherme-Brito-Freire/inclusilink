import { BluePanel } from "../components/BluePanel";
import {
  Checkbox,
  Divider,
  Field,
  GoogleButton,
  LinkBtn,
  PasswordInput,
  PrimaryButton,
  TextInput,
} from "../components/ui/FormElements";
import { LockIcon, MailIcon } from "../components/ui/Icons";
import { useNavigation } from "../hooks/useNavigation";
import { AuthLayout } from "../layouts/AuthLayout";
import type { Page } from "../types";

export const LoginPage = ({ go: goProp }: { go?: (p: Page) => void }) => {
  const { go: navGo } = useNavigation();
  const go = goProp ?? navGo;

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

      <form
        onSubmit={(e) => {
          e.preventDefault();
          go("perfil");
        }}
      >
        <Field label="E-mail" htmlFor="login-email">
          <TextInput id="login-email" type="email" placeholder="seunome@exemplo.com" icon={<MailIcon />} />
        </Field>
        <Field label="Senha" htmlFor="login-senha">
          <PasswordInput id="login-senha" placeholder="Digite sua senha" />
        </Field>
        <div className="flex items-center justify-between mb-5">
          <Checkbox id="lembrar">Lembrar de mim</Checkbox>
          <a href="#" className="text-xs font-semibold text-brand-blue hover:underline">
            Esqueci minha senha
          </a>
        </div>
        <PrimaryButton type="submit">Entrar na minha conta</PrimaryButton>
      </form>

      <Divider text="ou continue com" />
      <GoogleButton />

      <p className="mt-6 text-center text-sm text-muted">Ainda não tem uma conta?</p>
      <p className="mt-3 text-center text-sm">
        <LinkBtn onClick={() => go("cadastro")}>Cadastre-se gratuitamente</LinkBtn>
      </p>
      <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted">
        <LockIcon className="w-3.5 h-3.5" /> Seus dados estão seguros com a gente.
      </p>
    </AuthLayout>
  );
};

export default LoginPage;
