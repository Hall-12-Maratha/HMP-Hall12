'use server';

/**
 * @fileOverview Summarizes user profiles for admin review in the IITK HMP system.
 *
 * - summarizeUserProfile - A function that summarizes a user profile.
 * - SummarizeUserProfileInput - The input type for the summarizeUserProfile function.
 * - SummarizeUserProfileOutput - The return type for the summarizeUserProfile function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeUserProfileInputSchema = z.object({
  name: z.string().describe('The name of the user.'),
  email: z.string().email().describe('The email address of the user.'),
  role: z.string().describe('The role of the user.'),
  createdAt: z.string().describe('The date and time the user was created.'),
});

export type SummarizeUserProfileInput = z.infer<typeof SummarizeUserProfileInputSchema>;

const SummarizeUserProfileOutputSchema = z.object({
  summary: z.string().describe('A short summary of the user profile.'),
});

export type SummarizeUserProfileOutput = z.infer<typeof SummarizeUserProfileOutputSchema>;

export async function summarizeUserProfile(input: SummarizeUserProfileInput): Promise<SummarizeUserProfileOutput> {
  return summarizeUserProfileFlow(input);
}

const summarizeUserProfilePrompt = ai.definePrompt({
  name: 'summarizeUserProfilePrompt',
  input: {schema: SummarizeUserProfileInputSchema},
  output: {schema: SummarizeUserProfileOutputSchema},
  prompt: `You are an AI assistant helping an admin for the IITK HMP (Hall Management Portal) summarize user profiles.

  Summarize the following user profile in a concise manner, highlighting key information relevant to role assignment and verification within the IITK system.

  Name: {{{name}}}
  Email: {{{email}}}
  Role: {{{role}}}
  Created At: {{{createdAt}}}

  Summary:`,
});

const summarizeUserProfileFlow = ai.defineFlow(
  {
    name: 'summarizeUserProfileFlow',
    inputSchema: SummarizeUserProfileInputSchema,
    outputSchema: SummarizeUserProfileOutputSchema,
  },
  async input => {
    const {output} = await summarizeUserProfilePrompt(input);
    return output!;
  }
);
