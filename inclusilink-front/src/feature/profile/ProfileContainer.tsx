import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useJobApplications } from "../../hooks/useJobApplications";
import { useNavigation } from "../../hooks/useNavigation";
import { InclusiSpinner } from "../../components/feedback/InclusiSpinner";
import { UserApiService, type UserProfileResponse } from "../../services/api/userService";
import { AuthService } from "../../services/api/authService";
import { PostApiService } from "../../services/api/postService";
import {
  JobApplicationApiService,
  type JobApplicationResponse,
} from "../../services/api/jobApplicationService";
import {
  AccessIcon,
  BellIcon,
  BriefcaseIcon,
  CameraIcon,
  CheckCircle,
  LockIcon,
  LogoutIcon,
  PinIcon,
  ShareIcon,
  ChatIcon,
} from "../../components/ui/Icons";

export const ProfileContainer: React.FC = () => {
  const { id: routeId } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { user: authUser, isLoading: authLoading, logout, refreshUser } = useAuth();
  const { appliedJobIds } = useJobApplications();
  const { go } = useNavigation();

  const [targetUser, setTargetUser] = useState<UserProfileResponse | null>(null);
  const [userPosts, setUserPosts] = useState<Record<string, any>[]>([]);
  const [isLoadingTarget, setIsLoadingTarget] = useState<boolean>(false);
  const [targetError, setTargetError] = useState<string | null>(null);

  const [communityMembers, setCommunityMembers] = useState<UserProfileResponse[]>([]);
  const [loadingMembers, setLoadingMembers] = useState<boolean>(false);
  const [memberSearch, setMemberSearch] = useState<string>("");

  const [sharedFeedback, setSharedFeedback] = useState(false);
  const [connectFeedback, setConnectFeedback] = useState(false);

  // Estados de modais funcionais
  const [isApplicationsModalOpen, setIsApplicationsModalOpen] = useState(false);
  const [myApplications, setMyApplications] = useState<JobApplicationResponse[]>([]);
  const [loadingMyApplications, setLoadingMyApplications] = useState(false);

  // Estados: Editar Perfil
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [editUsername, setEditUsername] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editCpf, setEditCpf] = useState("");
  const [editCv, setEditCv] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [editSuccess, setEditSuccess] = useState<string | null>(null);

  // Estados: Alterar Senha
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changePasswordLoading, setChangePasswordLoading] = useState(false);
  const [changePasswordError, setChangePasswordError] = useState<string | null>(null);
  const [changePasswordSuccess, setChangePasswordSuccess] = useState<string | null>(null);

  // Estados: Avatar / Foto de Perfil
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarFeedback, setAvatarFeedback] = useState<string | null>(null);
  const [avatarVersion, setAvatarVersion] = useState<number>(Date.now());
  const [avatarLoadError, setAvatarLoadError] = useState(false);

  const [isAccessibilityModalOpen, setIsAccessibilityModalOpen] = useState(false);
  const [accessibilityPrefs, setAccessibilityPrefs] = useState<{
    highContrast: boolean;
    screenReader: boolean;
    libras: boolean;
    captions: boolean;
    largeFont: boolean;
  }>(() => {
    try {
      const stored = localStorage.getItem("inclusilink:accessibility-prefs");
      return stored
        ? JSON.parse(stored)
        : {
            highContrast: false,
            screenReader: false,
            libras: true,
            captions: true,
            largeFont: false,
          };
    } catch {
      return {
        highContrast: false,
        screenReader: false,
        libras: true,
        captions: true,
        largeFont: false,
      };
    }
  });

  const targetIdNum = routeId ? parseInt(routeId, 10) : undefined;
  const isViewingOtherUser = Boolean(targetIdNum && targetIdNum !== authUser?.id);

  const [isConnected, setIsConnected] = useState<boolean>(() => {
    if (!targetIdNum) return false;
    try {
      const conns: number[] = JSON.parse(localStorage.getItem("inclusilink:connections") || "[]");
      return conns.includes(targetIdNum);
    } catch {
      return false;
    }
  });

  const loadOtherUserProfile = useCallback(async (userId: number) => {
    setIsLoadingTarget(true);
    setTargetError(null);
    try {
      const [profileData, postsData] = await Promise.all([
        UserApiService.getById(userId),
        PostApiService.getByAuthor(userId).catch(() => []),
      ]);
      setTargetUser(profileData);
      setUserPosts(postsData);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Não foi possível carregar o perfil deste usuário.";
      setTargetError(msg);
    } finally {
      setIsLoadingTarget(false);
    }
  }, []);

  const loadCommunityMembers = useCallback(async (searchQuery?: string) => {
    setLoadingMembers(true);
    try {
      const list = await UserApiService.getAll(searchQuery);
      setCommunityMembers(list);
    } catch {
      setCommunityMembers([]);
    } finally {
      setLoadingMembers(false);
    }
  }, []);

  useEffect(() => {
    if (isViewingOtherUser && targetIdNum) {
      loadOtherUserProfile(targetIdNum);
    } else if (!isViewingOtherUser && authUser?.id) {
      refreshUser();
    }
  }, [isViewingOtherUser, targetIdNum, authUser?.id, loadOtherUserProfile, refreshUser]);

  const activeAvatarUrl = isViewingOtherUser ? targetUser?.avatarUrl : authUser?.avatarUrl;

  useEffect(() => {
    setAvatarLoadError(false);
  }, [activeAvatarUrl]);

  useEffect(() => {
    loadCommunityMembers();
  }, [loadCommunityMembers]);

  if (authLoading || isLoadingTarget) {
    return (
      <div className="p-16 flex flex-col items-center justify-center bg-white rounded-2xl border border-line">
        <InclusiSpinner size="lg" label="Carregando dados do perfil..." showText />
      </div>
    );
  }

  if (isViewingOtherUser && targetError) {
    return (
      <div className="p-10 bg-white rounded-2xl border border-line text-center space-y-4">
        <p className="text-base font-bold text-red-600">{targetError}</p>
        <p className="text-xs text-muted">O perfil solicitado pode não existir ou não estar disponível.</p>
        <button
          type="button"
          onClick={() => go("comunidade")}
          className="px-4 py-2 rounded-lg bg-brand-blue text-white text-xs font-bold hover:bg-brand-navy cursor-pointer transition-colors"
        >
          Voltar para a Comunidade
        </button>
      </div>
    );
  }

  // Define os dados de exibição dependendo se é o próprio perfil ou de outro usuário
  const displayName = isViewingOtherUser
    ? targetUser?.username || "Usuário InclusiLink"
    : authUser?.username || "Gabriel Silva";

  const displayRole = isViewingOtherUser
    ? targetUser?.role === "ROLE_COMPANY"
      ? `Empresa Parceira • ${targetUser?.companyName || "Equipe Corporativa"}`
      : "Candidato • Membro da Comunidade InclusiLink"
    : authUser?.role === "ROLE_COMPANY"
    ? `Empresa • ${authUser?.companyName || "Parceira"}`
    : "Desenvolvedor Mobile & Web • Foco em Acessibilidade";

  const displayEmail = isViewingOtherUser
    ? targetUser?.email || "contato@inclusilink.com"
    : authUser?.email || "gabriel.silva@exemplo.com";

  const userInitials = displayName.slice(0, 2).toUpperCase();

  const activeProfileId = isViewingOtherUser ? targetIdNum : authUser?.id;
  const canonicalUrl = activeProfileId
    ? `${window.location.origin}/perfil/${activeProfileId}`
    : window.location.href;

  const handleShare = () => {
    setSharedFeedback(true);
    navigator.clipboard?.writeText(canonicalUrl);
    window.setTimeout(() => setSharedFeedback(false), 2000);
  };

  const handleConnect = () => {
    if (!targetIdNum) return;
    try {
      const conns: number[] = JSON.parse(localStorage.getItem("inclusilink:connections") || "[]");
      const next = isConnected
        ? conns.filter((id) => id !== targetIdNum)
        : [...conns, targetIdNum];
      localStorage.setItem("inclusilink:connections", JSON.stringify(next));
      setIsConnected(!isConnected);
      setConnectFeedback(true);
      setTimeout(() => setConnectFeedback(false), 2000);
    } catch {
      setIsConnected(!isConnected);
    }
  };

  const handleTogglePref = (key: keyof typeof accessibilityPrefs) => {
    const next = { ...accessibilityPrefs, [key]: !accessibilityPrefs[key] };
    setAccessibilityPrefs(next);
    localStorage.setItem("inclusilink:accessibility-prefs", JSON.stringify(next));
  };

  const handleLogout = () => {
    logout();
    go("login");
  };

  const openEditProfileModal = () => {
    if (authUser) {
      setEditUsername(authUser.username || "");
      setEditEmail(authUser.email || "");
      setEditCpf("");
      setEditCv("");
      setEditError(null);
      setEditSuccess(null);
      setIsEditProfileOpen(true);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUser?.id) return;
    setEditLoading(true);
    setEditError(null);
    setEditSuccess(null);
    try {
      await UserApiService.update(authUser.id, {
        username: editUsername.trim(),
        email: editEmail.trim(),
        cpf: editCpf.trim() ? editCpf.trim() : undefined,
        cv: editCv.trim() ? editCv.trim() : undefined,
      });
      await refreshUser();
      setEditSuccess("Perfil atualizado com sucesso!");
      setTimeout(() => {
        setIsEditProfileOpen(false);
        setEditSuccess(null);
      }, 1200);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao atualizar dados de perfil.";
      setEditError(msg);
    } finally {
      setEditLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setChangePasswordError("A nova senha e a confirmação não coincidem.");
      return;
    }
    if (newPassword.length < 6) {
      setChangePasswordError("A nova senha deve ter no mínimo 6 caracteres.");
      return;
    }
    setChangePasswordLoading(true);
    setChangePasswordError(null);
    setChangePasswordSuccess(null);
    try {
      await AuthService.changePassword({ currentPassword, newPassword });
      setChangePasswordSuccess("Senha alterada com sucesso!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => {
        setIsChangePasswordOpen(false);
        setChangePasswordSuccess(null);
      }, 1200);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao alterar senha. Verifique a senha atual.";
      setChangePasswordError(msg);
    } finally {
      setChangePasswordLoading(false);
    }
  };

  const getFullAvatarUrl = (path?: string) => {
    if (!path) return undefined;
    const resolvedPath =
      path.startsWith("http://") || path.startsWith("https://")
        ? path
        : `${(import.meta as any).env?.VITE_API_URL || "http://localhost:8080"}${path.startsWith("/") ? path : `/${path}`}`;
    return `${resolvedPath}${resolvedPath.includes("?") ? "&" : "?"}v=${avatarVersion}`;
  };

  const handleAvatarFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !authUser?.id) return;

    if (!file.type.startsWith("image/")) {
      alert("Por favor selecione um arquivo de imagem válido (PNG, JPEG, WEBP).");
      return;
    }

    setIsUploadingAvatar(true);
    setAvatarFeedback(null);
    setAvatarLoadError(false);
    try {
      await UserApiService.uploadAvatar(authUser.id, file);
      setAvatarVersion(Date.now());
      await refreshUser();
      setAvatarFeedback("Foto de perfil atualizada!");
      setTimeout(() => setAvatarFeedback(null), 3000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao atualizar foto de perfil.";
      alert(msg);
    } finally {
      setIsUploadingAvatar(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveAvatar = async () => {
    if (!authUser?.id || !confirm("Deseja remover sua foto de perfil e voltar a exibir as iniciais?")) return;
    setIsUploadingAvatar(true);
    setAvatarLoadError(false);
    try {
      await UserApiService.deleteAvatar(authUser.id);
      setAvatarVersion(Date.now());
      await refreshUser();
      setAvatarFeedback("Foto removida. Iniciais ativas.");
      setTimeout(() => setAvatarFeedback(null), 3000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao remover foto de perfil.";
      alert(msg);
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Botão de retorno se estiver vendo outro perfil */}
      {isViewingOtherUser && (
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="text-xs font-bold text-brand-blue hover:underline cursor-pointer flex items-center gap-1"
          >
            ← Voltar
          </button>
          {authUser?.id && (
            <button
              type="button"
              onClick={() => {
                navigate(`/perfil/${authUser.id}`);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="text-xs font-semibold text-brand-teal hover:underline cursor-pointer"
            >
              Ir para o Meu Perfil →
            </button>
          )}
        </div>
      )}

      {/* Banner de URL Canônica Compartilhável */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 bg-brand-sky/25 border border-brand-blue/20 rounded-2xl">
        <div className="space-y-0.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-teal">
            {isViewingOtherUser ? "Link Canônico Deste Perfil" : "Seu Link Canônico de Perfil Público"}
          </p>
          <p className="text-xs text-brand-navy font-mono break-all font-semibold">{canonicalUrl}</p>
        </div>
        <button
          type="button"
          onClick={handleShare}
          className="shrink-0 px-3 py-1.5 rounded-lg bg-brand-blue hover:bg-brand-navy text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <ShareIcon className="w-3.5 h-3.5" />
          <span>{sharedFeedback ? "Link Copiado! ✓" : "Copiar Link Público"}</span>
        </button>
      </div>

      {/* Card Principal do Perfil */}
      <div className="rounded-2xl bg-white border border-line p-7 shadow-xs">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
          <div className="relative group">
            {getFullAvatarUrl(isViewingOtherUser ? targetUser?.avatarUrl : authUser?.avatarUrl) && !avatarLoadError ? (
              <img
                src={getFullAvatarUrl(isViewingOtherUser ? targetUser?.avatarUrl : authUser?.avatarUrl)}
                alt={`Foto de perfil de ${displayName}`}
                onError={() => setAvatarLoadError(true)}
                className="w-24 h-24 rounded-full object-cover border-4 border-brand-mint bg-surface shadow-xs"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-brand-sky text-brand-blue font-extrabold text-2xl flex items-center justify-center border-4 border-brand-mint shadow-xs select-none">
                {userInitials}
              </div>
            )}

            <span
              className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white"
              title="Online"
            />

            {!isViewingOtherUser && (
              <>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleAvatarFileSelected}
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                />
                <div className="absolute -bottom-1 -right-1 flex items-center gap-1">
                  {authUser?.avatarUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      title="Remover foto e voltar a usar as iniciais"
                      disabled={isUploadingAvatar}
                      className="w-6 h-6 rounded-full bg-white hover:bg-red-50 text-red-600 flex items-center justify-center shadow-xs border border-line cursor-pointer text-xs font-bold transition-colors"
                    >
                      ✕
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingAvatar}
                    title="Alterar foto de perfil"
                    className="w-8 h-8 rounded-full bg-brand-blue hover:bg-brand-navy text-white flex items-center justify-center shadow-md cursor-pointer border-2 border-white transition-all transform hover:scale-105"
                  >
                    {isUploadingAvatar ? (
                      <InclusiSpinner size="sm" />
                    ) : (
                      <CameraIcon className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="flex-1 text-center md:text-left space-y-2">
            {avatarFeedback && (
              <div className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200 animate-in fade-in">
                ✓ {avatarFeedback}
              </div>
            )}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-extrabold text-brand-navy">{displayName}</h2>
                <p className="text-sm font-semibold text-brand-teal">{displayRole}</p>
              </div>

              <div className="flex items-center justify-center gap-2">
                {isViewingOtherUser ? (
                  <>
                    <button
                      type="button"
                      onClick={handleConnect}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        isConnected
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                          : "bg-brand-blue hover:bg-brand-navy text-white"
                      }`}
                    >
                      {connectFeedback
                        ? isConnected ? "Conexão Ativa! ✓" : "Conexão Removida"
                        : isConnected ? "Conectado ✓" : "Conectar-se"}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/mensagens?userId=${targetIdNum}&name=${encodeURIComponent(displayName)}`)}
                      className="px-3.5 py-2 rounded-lg bg-brand-blue hover:bg-brand-navy text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <ChatIcon className="w-4 h-4" />
                      <span>Mensagem</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="px-3.5 py-2 rounded-lg border border-line hover:bg-surface text-xs font-semibold text-ink flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <ShareIcon className="w-4 h-4 text-brand-blue" />
                      <span>{sharedFeedback ? "Link copiado!" : "Compartilhar"}</span>
                    </button>
                  </>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={openEditProfileModal}
                      className="px-3.5 py-2 rounded-lg bg-brand-blue hover:bg-brand-navy text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Editar Perfil</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="px-3.5 py-2 rounded-lg border border-line hover:bg-surface text-xs font-semibold text-ink flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <ShareIcon className="w-4 h-4 text-brand-blue" />
                      <span>{sharedFeedback ? "Link copiado!" : "Compartilhar perfil"}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-muted pt-1">
              <span className="flex items-center gap-1">
                <PinIcon className="w-3.5 h-3.5 text-brand-blue" /> São Paulo, SP • Rede InclusiLink
              </span>
              <span>•</span>
              <span>{displayEmail}</span>
            </div>

            {/* Estatísticas do Perfil */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-line mt-4 text-center">
              <div className="p-3 bg-surface rounded-xl">
                <p className="text-xl font-extrabold text-brand-navy">
                  {isViewingOtherUser ? userPosts.length : appliedJobIds.length || 2}
                </p>
                <p className="text-xs text-muted font-medium">
                  {isViewingOtherUser ? "Publicações" : "Candidaturas ativas"}
                </p>
              </div>
              <div className="p-3 bg-surface rounded-xl">
                <p className="text-xl font-extrabold text-brand-teal">38</p>
                <p className="text-xs text-muted font-medium">Conexões inclusivas</p>
              </div>
              <div className="p-3 bg-surface rounded-xl">
                <p className="text-xl font-extrabold text-brand-blue">
                  {isViewingOtherUser ? "PCD" : "12"}
                </p>
                <p className="text-xs text-muted font-medium">
                  {isViewingOtherUser ? "Selo Acessibilidade" : "Publicações"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CASO OUTRO USUÁRIO: Mostra as publicações feitas por ele */}
      {isViewingOtherUser ? (
        <div className="bg-white rounded-2xl border border-line p-7 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-brand-navy">
              Publicações na Comunidade por {displayName}
            </h3>
            <span className="text-xs font-bold text-brand-teal px-2.5 py-0.5 rounded-full bg-brand-sky">
              {userPosts.length} posts
            </span>
          </div>

          {userPosts.length === 0 ? (
            <div className="p-8 text-center bg-surface rounded-xl border border-line">
              <p className="text-sm font-semibold text-ink">Este usuário ainda não publicou no feed.</p>
              <p className="text-xs text-muted mt-1">Fique de olho na comunidade para novas postagens!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {userPosts.map((post) => (
                <div key={post.id} className="p-4 rounded-xl border border-line bg-surface hover:bg-white transition-all space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-md bg-brand-sky text-brand-blue text-[11px] font-bold">
                      {post.tag || "Comunidade"}
                    </span>
                    <span className="text-[11px] text-muted">Recente</span>
                  </div>
                  <h4 className="text-sm font-extrabold text-brand-navy">{post.name || post.title}</h4>
                  <p className="text-xs text-ink line-clamp-2">{post.content || post.description}</p>
                  <div className="pt-2 flex items-center justify-between text-xs text-brand-blue font-semibold">
                    <span>❤️ {post.likes || 0} curtidas</span>
                    <button
                      type="button"
                      onClick={() => navigate(`/comunidade/${post.id}`)}
                      className="hover:underline cursor-pointer"
                    >
                      Ver post completo →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* CASO PRÓPRIO USUÁRIO: Ações de Carreira, Gestão de Empresa e Sessão */
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl border border-line p-5 space-y-3">
            <h3 className="text-sm font-bold text-brand-navy uppercase tracking-wider">Carreira & Oportunidades</h3>

            <button
              type="button"
              onClick={() => go("empresa")}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-surface text-left transition-colors cursor-pointer border border-brand-teal/20 bg-brand-sky/20"
            >
              <div className="w-9 h-9 rounded-lg bg-brand-blue flex items-center justify-center shrink-0">
                <BriefcaseIcon className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-brand-navy">Minha Empresa & Equipe</p>
                <p className="text-xs text-brand-teal font-medium">
                  {authUser?.companyId ? `Gerenciar ${authUser.companyName || "Empresa"}` : "Registrar Empresa Parceira"}
                </p>
              </div>
              <span className="text-xs font-bold text-brand-blue">Acessar →</span>
            </button>

            <button
              type="button"
              onClick={async () => {
                setIsApplicationsModalOpen(true);
                setLoadingMyApplications(true);
                try {
                  const apps = await JobApplicationApiService.getMyApplications();
                  setMyApplications(apps);
                } catch {
                  // mantém lista atual
                } finally {
                  setLoadingMyApplications(false);
                }
              }}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-surface text-left transition-colors cursor-pointer"
            >
              <div className="w-9 h-9 rounded-lg bg-brand-sky flex items-center justify-center shrink-0">
                <BriefcaseIcon className="w-4 h-4 text-brand-blue" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-ink">Minhas Candidaturas</p>
                <p className="text-xs text-muted">
                  {appliedJobIds.length > 0
                    ? `${appliedJobIds.length} candidatura(s) enviada(s)`
                    : "Acompanhe seus processos em andamento"}
                </p>
              </div>
              <span className="text-xs font-bold text-brand-blue">Ver →</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAccessibilityModalOpen(true)}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-surface text-left transition-colors cursor-pointer"
            >
              <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                <AccessIcon className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-ink">Preferências de Acessibilidade</p>
                <p className="text-xs text-muted">Intérprete de Libras, contraste, tecnologias assistivas</p>
              </div>
              <span className="text-xs font-bold text-brand-blue">Ajustar →</span>
            </button>

            <button
              type="button"
              onClick={() => go("notificacoes")}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-surface text-left transition-colors cursor-pointer"
            >
              <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
                <BellIcon className="w-4 h-4 text-amber-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-ink">Notificações e Alertas</p>
                <p className="text-xs text-muted">Novas oportunidades e mensagens</p>
              </div>
            </button>
          </div>

          <div className="bg-white rounded-xl border border-line p-5 space-y-3">
            <h3 className="text-sm font-bold text-brand-navy uppercase tracking-wider">Conta e Sessão</h3>

            <div className="p-3 bg-surface rounded-lg space-y-1">
              <p className="text-xs text-muted font-medium">Status da Conta</p>
              <p className="text-xs font-semibold text-ink flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" /> Autenticado com Token Ativo
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setChangePasswordError(null);
                setChangePasswordSuccess(null);
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
                setIsChangePasswordOpen(true);
              }}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-surface text-left transition-colors cursor-pointer border border-line"
            >
              <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                <LockIcon className="w-4 h-4 text-brand-navy" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-ink">Alterar Senha</p>
                <p className="text-xs text-muted">Atualizar credencial de segurança da conta</p>
              </div>
              <span className="text-xs font-bold text-brand-blue">Alterar →</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 p-3 rounded-lg bg-red-50 hover:bg-red-100 text-left transition-colors cursor-pointer text-red-700 font-semibold text-sm mt-4"
            >
              <LogoutIcon className="w-4 h-4 text-red-700" />
              <span>Sair da minha conta</span>
            </button>
          </div>
        </div>
      )}

      {/* SEÇÃO: Membros da Comunidade InclusiLink (Explore outros perfis) */}
      <div className="bg-white rounded-2xl border border-line p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-brand-navy">Membros da Comunidade InclusiLink</h3>
            <p className="text-xs text-muted">
              Conheça outros profissionais, candidatos e recrutadores na plataforma. Clique para ver o perfil público.
            </p>
          </div>
          <div className="w-full sm:w-64">
            <input
              type="text"
              value={memberSearch}
              onChange={(e) => {
                setMemberSearch(e.target.value);
                loadCommunityMembers(e.target.value);
              }}
              placeholder="Buscar por nome ou e-mail..."
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-line focus:outline-hidden focus:border-brand-blue"
            />
          </div>
        </div>

        {loadingMembers ? (
          <div className="py-8 flex justify-center">
            <InclusiSpinner size="sm" label="Carregando membros..." showText />
          </div>
        ) : communityMembers.length === 0 ? (
          <div className="p-6 text-center bg-surface rounded-xl border border-line">
            <p className="text-xs text-muted">Nenhum membro encontrado com os critérios de busca.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
            {communityMembers
              .filter((m) => m.id !== activeProfileId)
              .slice(0, 6)
              .map((member) => {
                const initials = (member.username || "U").slice(0, 2).toUpperCase();
                const isCompany = member.role === "ROLE_COMPANY";
                return (
                  <div
                    key={member.id}
                    className="p-3 rounded-xl border border-line bg-surface hover:bg-white hover:border-brand-teal/40 transition-all flex flex-col justify-between space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      {member.avatarUrl ? (
                        <img
                          src={getFullAvatarUrl(member.avatarUrl)}
                          alt={member.username}
                          className="w-10 h-10 rounded-full object-cover border border-brand-mint shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-brand-sky text-brand-blue font-bold text-xs flex items-center justify-center shrink-0">
                          {initials}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-brand-navy truncate">{member.username}</p>
                        <p className="text-[11px] text-muted truncate">{member.email}</p>
                        <span
                          className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            isCompany ? "bg-amber-100 text-amber-800" : "bg-brand-sky text-brand-blue"
                          }`}
                        >
                          {isCompany ? "Empresa Parceira" : "Candidato"}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        navigate(`/perfil/${member.id}`);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="w-full py-1.5 rounded-lg border border-line hover:bg-brand-blue hover:text-white hover:border-brand-blue text-[11px] font-bold text-ink text-center transition-colors cursor-pointer"
                    >
                      Ver Perfil Público →
                    </button>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* Modal: Minhas Candidaturas */}
      {isApplicationsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-line w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
            <div className="p-5 border-b border-line flex items-center justify-between bg-surface">
              <div className="flex items-center gap-2">
                <BriefcaseIcon className="w-5 h-5 text-brand-blue" />
                <h3 className="text-base font-bold text-brand-navy">Minhas Candidaturas Enviadas</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsApplicationsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white border border-line text-ink hover:bg-slate-100 flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-3">
              {loadingMyApplications ? (
                <div className="py-12 flex flex-col items-center justify-center">
                  <InclusiSpinner size="md" label="Carregando suas candidaturas..." showText />
                </div>
              ) : myApplications.length === 0 ? (
                <div className="py-10 text-center bg-surface rounded-xl border border-line">
                  <p className="text-sm font-bold text-ink">Nenhuma candidatura registrada ainda</p>
                  <p className="text-xs text-muted mt-1">
                    Explore vagas inclusivas com GPS e candidate-se para acompanhar seu status aqui!
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsApplicationsModalOpen(false);
                      go("explorar");
                    }}
                    className="mt-4 px-4 py-2 rounded-lg bg-brand-blue hover:bg-brand-navy text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Explorar Vagas Abertas
                  </button>
                </div>
              ) : (
                myApplications.map((app) => (
                  <div
                    key={app.id}
                    className="p-4 rounded-xl border border-line bg-surface/50 hover:bg-white transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h4 className="text-sm font-bold text-brand-navy">{app.jobTitle}</h4>
                        <p className="text-xs text-muted">{app.companyName || "Empresa Parceira"}</p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          app.status === "APPROVED"
                            ? "bg-emerald-100 text-emerald-800"
                            : app.status === "REJECTED"
                            ? "bg-red-100 text-red-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {app.status === "APPROVED"
                          ? "✓ Aprovada"
                          : app.status === "REJECTED"
                          ? "✗ Não selecionado"
                          : "⏳ Em Análise"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-line/60 text-xs">
                      <span className="text-muted">
                        Inscrito em: {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : "Recentemente"}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setIsApplicationsModalOpen(false);
                          navigate(`/vagas/${app.jobId}`);
                        }}
                        className="text-brand-blue font-bold hover:underline cursor-pointer"
                      >
                        Ver Detalhes da Vaga →
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Preferências de Acessibilidade */}
      {isAccessibilityModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-line w-full max-w-lg overflow-hidden">
            <div className="p-5 border-b border-line flex items-center justify-between bg-surface">
              <div className="flex items-center gap-2">
                <AccessIcon className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-bold text-brand-navy">Preferências de Acessibilidade</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAccessibilityModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white border border-line text-ink hover:bg-slate-100 flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-muted">
                Suas preferências são salvas localmente e utilizadas pelas empresas parceiras para adaptar processos seletivos e entrevistas.
              </p>

              <div className="space-y-3">
                {[
                  {
                    key: "libras" as const,
                    title: "Intérprete de Libras",
                    desc: "Sinalizar necessidade de suporte com Língua Brasileira de Sinais",
                  },
                  {
                    key: "screenReader" as const,
                    title: "Compatibilidade com Leitor de Telas",
                    desc: "Otimizar interfaces para NVDA, JAWS e TalkBack",
                  },
                  {
                    key: "captions" as const,
                    title: "Legendas em Vídeos e Chamadas",
                    desc: "Preferência por transcrições e legendagem de áudio",
                  },
                  {
                    key: "highContrast" as const,
                    title: "Modo Alto Contraste",
                    desc: "Realçar bordas e textos para melhor legibilidade",
                  },
                  {
                    key: "largeFont" as const,
                    title: "Tipografia Ampliada",
                    desc: "Aumentar tamanho de leitura dos blocos de texto",
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-start justify-between gap-4 p-3 rounded-xl border border-line hover:bg-surface cursor-pointer transition-colors"
                  >
                    <div>
                      <p className="text-sm font-bold text-brand-navy">{item.title}</p>
                      <p className="text-xs text-muted">{item.desc}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={accessibilityPrefs[item.key]}
                      onChange={() => handleTogglePref(item.key)}
                      className="mt-1 w-4 h-4 accent-brand-blue cursor-pointer"
                    />
                  </label>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setIsAccessibilityModalOpen(false)}
                className="w-full mt-4 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-navy text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Salvar Preferências
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Editar Perfil */}
      {isEditProfileOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-line w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-line flex items-center justify-between bg-surface">
              <h3 className="text-base font-bold text-brand-navy">Editar Meu Perfil</h3>
              <button
                type="button"
                onClick={() => setIsEditProfileOpen(false)}
                className="w-8 h-8 rounded-full bg-white border border-line text-ink hover:bg-slate-100 flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateProfile} className="p-6 space-y-4">
              {editError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
                  {editError}
                </div>
              )}
              {editSuccess && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
                  {editSuccess}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-brand-navy uppercase mb-1">
                  Nome / Nome Social *
                </label>
                <input
                  type="text"
                  required
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-hidden focus:border-brand-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-navy uppercase mb-1">
                  E-mail *
                </label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-hidden focus:border-brand-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-navy uppercase mb-1">
                  CPF (opcional)
                </label>
                <input
                  type="text"
                  value={editCpf}
                  onChange={(e) => setEditCpf(e.target.value)}
                  placeholder="000.000.000-00"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-hidden focus:border-brand-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-navy uppercase mb-1">
                  Biografia & Resumo Profissional / Currículo
                </label>
                <textarea
                  rows={3}
                  value={editCv}
                  onChange={(e) => setEditCv(e.target.value)}
                  placeholder="Conte sobre sua formação, experiência e acessibilidades necessárias..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-hidden focus:border-brand-blue resize-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditProfileOpen(false)}
                  className="w-1/2 py-2.5 rounded-xl border border-line text-ink text-xs font-bold hover:bg-surface cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="w-1/2 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-navy text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {editLoading ? "Salvando..." : "Salvar Alterações"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Alterar Senha */}
      {isChangePasswordOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-line w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-line flex items-center justify-between bg-surface">
              <h3 className="text-base font-bold text-brand-navy">Alterar Senha de Acesso</h3>
              <button
                type="button"
                onClick={() => setIsChangePasswordOpen(false)}
                className="w-8 h-8 rounded-full bg-white border border-line text-ink hover:bg-slate-100 flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="p-6 space-y-4">
              {changePasswordError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
                  {changePasswordError}
                </div>
              )}
              {changePasswordSuccess && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
                  {changePasswordSuccess}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-brand-navy uppercase mb-1">
                  Senha Atual *
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Digite sua senha atual"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-hidden focus:border-brand-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-navy uppercase mb-1">
                  Nova Senha (mínimo 6 caracteres) *
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Digite a nova senha"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-hidden focus:border-brand-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-navy uppercase mb-1">
                  Confirmar Nova Senha *
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirme a nova senha"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-hidden focus:border-brand-blue"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsChangePasswordOpen(false)}
                  className="w-1/2 py-2.5 rounded-xl border border-line text-ink text-xs font-bold hover:bg-surface cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={changePasswordLoading}
                  className="w-1/2 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-navy text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {changePasswordLoading ? "Alterando..." : "Atualizar Senha"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
