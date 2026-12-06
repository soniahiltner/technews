export type DigestEmailSendInput = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

export interface DigestEmailProvider {
  send(input: DigestEmailSendInput): Promise<{ providerMessageId: string }>;
}
