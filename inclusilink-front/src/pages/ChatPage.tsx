import { MainHeader } from "../components/MainHeader";
import { PageBanner } from "../components/PageBanner";
import { SimpleFooter } from "../components/SimpleFooter";
import { ChatContainer } from "../feature/chat/ChatContainer";

export const ChatPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <MainHeader />
      <PageBanner
        crumbs={["Início", "Comunicação", "Mensagens"]}
        title="Mensagens & Chat em Tempo Real"
        subtitle="Converse diretamente com empresas, recrutadores e membros da comunidade InclusiLink."
      />

      <main className="flex-1 w-full">
        <ChatContainer />
      </main>

      <SimpleFooter />
    </div>
  );
};

export default ChatPage;
