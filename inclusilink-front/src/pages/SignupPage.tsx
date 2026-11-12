import { useState, useEffect } from "react";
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
import { AuthTabs } from "../feature/auth/AuthTabs";
import { useNavigation } from "../hooks/useNavigation";
import { useAuth } from "../hooks/useAuth";
import { AuthLayout } from "../layouts/AuthLayout";
import type { AccountRole, Page } from "../types";
import { UserDataClass } from "../domain/models/UserDataClass";
import { CompanyDataClass } from "../domain/models/CompanyDataClass";
import { ValidationErrorHandler, type ErrorReport } from "../domain/validation/ValidationErrorHandler";
import { CompanyApiService } from "../services/api/companyService";

export const SignupPage = ({
  go: goProp,
  role = "candidato",
}: {
  go?: (p: Page) => void;
  role?: AccountRole;
}) => {
  const { go: navGo } = useNavigation();
  const { register, user, isAuthenticated, refreshUser } = useAuth();
  const go = goProp ?? navGo;
  const isCompany = role === "empresa";

  // Se já estiver logado em uma conta corporativa, redireciona para a tela da empresa
  useEffect(() => {
    if (isAuthenticated && (user?.companyId || user?.role === "ROLE_COMPANY" || user?.role === "empresa")) {
      go("empresa");
    }
  }, [isAuthenticated, user, go]);

  // Form states
  const [candName, setCandName] = useState("");
  const [candEmail, setCandEmail] = useState("");
  const [empName, setEmpName] = useState("");
  const [empCnpj, setEmpCnpj] = useState("");
  const [empEmail, setEmpEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [errorReport, setErrorReport] = useState<ErrorReport | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorReport(null);

    if (!acceptedTerms) {
      setErrorReport({
        hasErrors: true,
        message: "Você deve aceitar os Termos de Uso e a Política de Privacidade.",
        fieldErrors: { termos: "Aceite obrigatório dos termos." },
      });
      return;
    }

    if (password !== passwordConfirm) {
      setErrorReport({
        hasErrors: true,
        message: "As senhas digitadas não coincidem.",
        fieldErrors: { passwordConfirm: "A confirmação da senha não coincide." },
      });
      return;
    }

    // Validação estrita via Dataclasses
    if (isCompany) {
      const companyVal = ValidationErrorHandler.executeSafe(() => {
        const company = new CompanyDataClass();
        company.name = empName;
        company.cnpj = empCnpj;
        company.email = empEmail;
        return company;
      });

      if (companyVal.report) {
        setErrorReport(companyVal.report);
        return;
      }

      // Valida senha
      const userVal = ValidationErrorHandler.executeSafe(() => {
        const u = new UserDataClass();
        u.username = empName.slice(0, 30);
        u.email = empEmail;
        u.password = password;
        u.role = "ROLE_COMPANY";
        return u;
      });

      if (userVal.report) {
        setErrorReport(userVal.report);
        return;
      }
    } else {
      const userVal = ValidationErrorHandler.executeSafe(() => {
        const u = new UserDataClass();
        u.username = candName;
        u.email = candEmail;
        u.password = password;
        u.role = "ROLE_CUSTOMER";
        return u;
      });

      if (userVal.report) {
        setErrorReport(userVal.report);
        return;
      }
    }

    setLoading(true);
    try {
      if (!isCompany) {
        const user = new UserDataClass({
          username: candName,
          email: candEmail,
          password: password,
          role: "ROLE_CUSTOMER",
        });
        await register(user);
        go("perfil");
      } else {
        const companyUser = new UserDataClass({
          username: empName.slice(0, 30),
          email: empEmail,
          password: password,
          role: "ROLE_COMPANY",
        });
        await register(companyUser);

        try {
          await CompanyApiService.create({
            name: empName,
            email: empEmail,
            cnpj: empCnpj,
          });
          await refreshUser();
        } catch (companyErr) {
          console.warn("Empresa já existente ou erro ao associar:", companyErr);
        }
        go("empresa");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao realizar cadastro. Tente novamente.";
      setErrorReport({
        hasErrors: true,
        message: msg,
        fieldErrors: {},
      });
    } finally {
      setLoading(false);
    }
  };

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

      {errorReport && (
        <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          <p className="font-semibold">{errorReport.message}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {isCompany ? (
          <>
            <Field label="Nome da empresa" htmlFor="empresa-nome">
              <TextInput
                id="empresa-nome"
                placeholder="Qual é o nome da sua empresa?"
                value={empName}
                onChange={setEmpName}
              />
              {errorReport?.fieldErrors?.name && (
                <p className="mt-1 text-xs text-red-600">{errorReport.fieldErrors.name}</p>
              )}
            </Field>

            <Field label="CNPJ" htmlFor="empresa-cnpj">
              <TextInput
                id="empresa-cnpj"
                placeholder="00.000.000/0000-00"
                value={empCnpj}
                onChange={setEmpCnpj}
              />
              {errorReport?.fieldErrors?.cnpj && (
                <p className="mt-1 text-xs text-red-600">{errorReport.fieldErrors.cnpj}</p>
              )}
            </Field>

            <Field label="E-mail corporativo" htmlFor="empresa-email">
              <TextInput
                id="empresa-email"
                type="email"
                placeholder="seunome@empresa.com.br"
                icon={<MailIcon />}
                value={empEmail}
                onChange={setEmpEmail}
              />
              {errorReport?.fieldErrors?.email && (
                <p className="mt-1 text-xs text-red-600">{errorReport.fieldErrors.email}</p>
              )}
            </Field>
          </>
        ) : (
          <>
            <Field label="Nome completo" htmlFor="cand-nome">
              <TextInput
                id="cand-nome"
                placeholder="Como você se chama?"
                value={candName}
                onChange={setCandName}
              />
              {errorReport?.fieldErrors?.username && (
                <p className="mt-1 text-xs text-red-600">{errorReport.fieldErrors.username}</p>
              )}
            </Field>

            <Field label="E-mail" htmlFor="cand-email">
              <TextInput
                id="cand-email"
                type="email"
                placeholder="seunome@exemplo.com"
                icon={<MailIcon />}
                value={candEmail}
                onChange={setCandEmail}
              />
              {errorReport?.fieldErrors?.email && (
                <p className="mt-1 text-xs text-red-600">{errorReport.fieldErrors.email}</p>
              )}
            </Field>
          </>
        )}

        <Field label="Crie uma senha" htmlFor="senha" hint="Mínimo 8 caracteres, com letras e números.">
          <PasswordInput
            id="senha"
            placeholder="No mínimo 8 caracteres"
            value={password}
            onChange={setPassword}
          />
          {errorReport?.fieldErrors?.password && (
            <p className="mt-1 text-xs text-red-600">{errorReport.fieldErrors.password}</p>
          )}
        </Field>

        <Field label="Confirme sua senha" htmlFor="senha2">
          <PasswordInput
            id="senha2"
            placeholder="Digite a senha novamente"
            value={passwordConfirm}
            onChange={setPasswordConfirm}
          />
          {errorReport?.fieldErrors?.passwordConfirm && (
            <p className="mt-1 text-xs text-red-600">{errorReport.fieldErrors.passwordConfirm}</p>
          )}
        </Field>

        <div className="mb-5">
          <Checkbox
            id="termos"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
          >
            Li e concordo com os <strong className="text-brand-blue">Termos de uso</strong> e a{" "}
            <strong className="text-brand-blue">Política de Privacidade</strong> da InclusiLink.
          </Checkbox>
        </div>

        <PrimaryButton type="submit" disabled={loading}>
          {loading
            ? "Processando..."
            : isCompany
            ? "Criar conta gratuita da empresa"
            : "Criar minha conta gratuita"}
        </PrimaryButton>
      </form>

      <Divider text="" />

      <p className="mt-6 text-center text-sm text-muted">
        Já faz parte da InclusiLink? <LinkBtn onClick={() => go("login")}>Entre na sua conta</LinkBtn>
      </p>
    </AuthLayout>
  );
};

export default SignupPage;
