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
import { MailIcon } from "../components/ui/Icons";
import { AuthTabs } from "../feature/auth/AuthTabs";
import { useNavigation } from "../hooks/useNavigation";
import { AuthLayout } from "../layouts/AuthLayout";
import type { AccountRole, Page } from "../types";

export const SignupPage = ({
  go: goProp,
  role = "candidato",
}: {
  go?: (p: Page) => void;
  role?: AccountRole;
}) => {
  const { go: navGo } = useNavigation();
  const go = goProp ?? navGo;
  const isCompany = role === "empresa";

  return (
    <AuthLayout
      go={go}
      panel={
        <BluePanel
          eyebrow={isCompany ? "Sua empresa pode abrir caminhos" : "Seu talento tem lugar aqui"}
          title={
            isCompany ? (
              <>
                O próximo capítulo
                <br />
                da sua empresa
                <br />
                começa com inclusão.
              </>
            ) : (
              <>
                O próximo capítulo
                <br />
                da sua carreira
                <br />
                começa com você.
              </>
            )
          }
          text={
            isCompany
              ? "Crie o perfil da sua empresa e encontre talentos que trazem novas perspectivas para a sua equipe."
              : "Crie seu perfil e encontre empresas que valorizam suas habilidades e respeitam sua história."
          }
        />
      }
    >
      <p className="text-[11px] font-bold tracking-wide text-brand-blue uppercase">Um novo começo</p>
      <h1 className="mt-3 text-3xl font-extrabold text-ink">Vamos abrir caminhos?</h1>
      <p className="mt-2 mb-6 text-sm text-muted">
        {isCompany
          ? "Crie sua conta gratuita e encontre talentos para sua empresa."
          : "Crie sua conta gratuita. Seu talento é o que importa."}
      </p>

      <AuthTabs active={role} go={go} />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(isCompany ? "vaga" : "perfil");
        }}
      >
        {isCompany ? (
          <>
            <Field label="Nome da empresa" htmlFor="empresa-nome">
              <TextInput id="empresa-nome" placeholder="Qual é o nome da sua empresa?" />
            </Field>
            <Field label="CNPJ" htmlFor="empresa-cnpj">
              <TextInput id="empresa-cnpj" placeholder="00.000.000/0000-00" />
            </Field>
            <Field label="E-mail corporativo" htmlFor="empresa-email">
              <TextInput
                id="empresa-email"
                type="email"
                placeholder="seunome@empresa.com.br"
                icon={<MailIcon />}
              />
            </Field>
          </>
        ) : (
          <>
            <Field label="Nome completo" htmlFor="cand-nome">
              <TextInput id="cand-nome" placeholder="Como você se chama?" />
            </Field>
            <Field label="E-mail" htmlFor="cand-email">
              <TextInput id="cand-email" type="email" placeholder="seunome@exemplo.com" icon={<MailIcon />} />
            </Field>
          </>
        )}
        <Field label="Crie uma senha" htmlFor="senha" hint="Use letras, números e pelo menos um símbolo.">
          <PasswordInput id="senha" placeholder="No mínimo 8 caracteres" />
        </Field>
        <Field label="Confirme sua senha" htmlFor="senha2">
          <PasswordInput id="senha2" placeholder="Digite a senha novamente" />
        </Field>

        <div className="mb-5">
          <Checkbox id="termos">
            Li e concordo com os <strong className="text-brand-blue">Termos de uso</strong> e a{" "}
            <strong className="text-brand-blue">Política de Privacidade</strong> da InclusiLink.
          </Checkbox>
        </div>
        <PrimaryButton type="submit">
          {isCompany ? "Criar conta gratuita da empresa" : "Criar minha conta gratuita"}
        </PrimaryButton>
      </form>

      <Divider text="ou continue com" />
      <GoogleButton />

      <p className="mt-6 text-center text-sm text-muted">
        Já faz parte da InclusiLink? <LinkBtn onClick={() => go("login")}>Entre na sua conta</LinkBtn>
      </p>
    </AuthLayout>
  );
};

export default SignupPage;
