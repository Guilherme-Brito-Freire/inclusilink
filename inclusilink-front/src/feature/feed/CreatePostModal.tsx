import { useState } from "react";
import { Field, TextInput } from "../../components/ui/FormElements";
import { CloseIcon } from "../../components/ui/Icons";
import { inputBase } from "../../styles/formStyles";

const TAG_OPTIONS = ["Vaga Afirmativa", "Conquista", "Capacitação", "Dica"];

export const CreatePostModal = ({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { title: string; tag: string; content: string; location: string }) => void;
}) => {
  const [title, setTitle] = useState("");
  const [tag, setTag] = useState(TAG_OPTIONS[0]);
  const [location, setLocation] = useState("São Paulo, SP");
  const [content, setContent] = useState("");

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    onSubmit({
      title: title.trim(),
      tag,
      content: content.trim(),
      location: location.trim() || "São Paulo, SP",
    });
    setTitle("");
    setContent("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-criar-post"
    >
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl">
        <div className="flex items-center justify-between pb-4 border-b border-line">
          <div>
            <h2 id="modal-criar-post" className="text-xl font-bold text-brand-navy">
              Nova Publicação
            </h2>
            <p className="text-xs text-muted">
              Compartilhe conquistas, dicas ou oportunidades acessíveis com a comunidade.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="p-2 rounded-lg text-muted hover:text-ink hover:bg-surface cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5">
          <Field label="Categoria" required htmlFor="post-tag">
            <div className="flex flex-wrap gap-2">
              {TAG_OPTIONS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTag(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    tag === t
                      ? "bg-brand-teal border-brand-teal text-white"
                      : "bg-surface border-line text-ink hover:border-brand-blue"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Título da publicação" required htmlFor="post-title">
            <TextInput
              id="post-title"
              value={title}
              onChange={setTitle}
              placeholder="Ex: Minha primeira semana trabalhando com acessibilidade"
            />
          </Field>

          <Field label="Localização / Modalidade" htmlFor="post-loc">
            <TextInput
              id="post-loc"
              value={location}
              onChange={setLocation}
              placeholder="Ex: 100% Remoto • São Paulo, SP"
            />
          </Field>

          <Field label="Conteúdo" required htmlFor="post-content">
            <textarea
              id="post-content"
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Escreva os detalhes da sua publicação..."
              className={`${inputBase} h-auto py-3 resize-y`}
            />
          </Field>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-5 rounded-lg border border-line bg-white text-sm font-semibold text-ink hover:border-brand-blue cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-11 px-6 rounded-lg bg-brand-blue hover:bg-brand-navy text-white text-sm font-semibold cursor-pointer"
            >
              Publicar no Feed
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
