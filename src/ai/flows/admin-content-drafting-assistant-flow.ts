'use server';
/**
 * @fileOverview An AI assistant for 'Leiding' members to generate engaging drafts and summaries for various content types.
 *
 * - draftContent - A function that handles the content drafting process.
 * - AdminContentDraftingAssistantInput - The input type for the draftContent function.
 * - AdminContentDraftingAssistantOutput - The return type for the draftContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdminContentDraftingAssistantInputSchema = z.object({
  contentType: z
    .enum(['news article', 'event description', 'tak overview'])
    .describe(
      'The type of content being drafted (e.g., news article, event description, tak overview).'
    ),
  rawContent: z
    .string()
    .describe('The raw content provided by the user to be drafted or summarized.')
    .min(10, 'Content must be at least 10 characters long.'),
});
export type AdminContentDraftingAssistantInput = z.infer<
  typeof AdminContentDraftingAssistantInputSchema
>;

const AdminContentDraftingAssistantOutputSchema = z.object({
  draft: z
    .string()
    .describe('The AI-generated engaging draft or summary of the content.'),
});
export type AdminContentDraftingAssistantOutput = z.infer<
  typeof AdminContentDraftingAssistantOutputSchema
>;

export async function draftContent(
  input: AdminContentDraftingAssistantInput
): Promise<AdminContentDraftingAssistantOutput> {
  return adminContentDraftingAssistantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'adminContentDraftingAssistantPrompt',
  input: {schema: AdminContentDraftingAssistantInputSchema},
  output: {schema: AdminContentDraftingAssistantOutputSchema},
  prompt: `You are an AI assistant for Scouts Heule. Your goal is to help 'Leiding' members quickly generate engaging drafts and summaries for various content types, maintaining a consistent and enthusiastic tone suitable for a youth movement.

Based on the following raw content and content type, generate an engaging draft or summary. Focus on clarity, excitement, and a tone that resonates with parents and children, as appropriate for the content type.

Content Type: {{{contentType}}}
Raw Content: {{{rawContent}}}

Please provide a well-structured and concise draft.`,
});

const adminContentDraftingAssistantFlow = ai.defineFlow(
  {
    name: 'adminContentDraftingAssistantFlow',
    inputSchema: AdminContentDraftingAssistantInputSchema,
    outputSchema: AdminContentDraftingAssistantOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
