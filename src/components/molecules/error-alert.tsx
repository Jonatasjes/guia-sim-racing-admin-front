import { Alert } from "@/components/atoms";

type ErrorAlertProps = {
  title: string;
  messages: string[];
};

/** Alerta de erro com a lista de mensagens (ex.: os erros devolvidos pela API). */
export function ErrorAlert({ title, messages }: ErrorAlertProps) {
  return (
    <Alert
      tone="error"
      title={title}
      description={
        <ul className="list-disc space-y-1 pl-5">
          {messages.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      }
    />
  );
}
