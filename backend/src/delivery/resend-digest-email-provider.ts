import { Resend } from "resend";
import type {
  DigestEmailProvider,
  DigestEmailSendInput,
} from "./email-provider.js";

export class ResendDigestEmailProvider implements DigestEmailProvider {
  constructor(
    private readonly apiKey: string,
    private readonly from: string,
  ) {}

  async send(
    input: DigestEmailSendInput,
  ): Promise<{ providerMessageId: string }> {
    const resend = new Resend(this.apiKey);
    const { data, error } = await resend.emails.send({
      from: this.from,
      to: [input.to],
      subject: input.subject,
      html: input.html,
      text: input.text,
    });

    if (error) {
      throw new Error(`Resend failed to send digest: ${error.message}`);
    }
    if (!data?.id) {
      throw new Error("Resend did not return a provider message ID.");
    }

    return { providerMessageId: data.id };
  }
}
