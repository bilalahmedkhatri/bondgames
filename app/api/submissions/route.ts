import { NextRequest, NextResponse } from 'next/server';
import { submitGuestPost, submitAdInquiry, submitContactMessage } from '@/lib/db/submissions';
import { choiceInput, emailInput, InputError, inputErrorResponse, objectInput, readJsonInput, textInput } from '@/lib/api-input';
import { contributorPackages } from '@/lib/contributor-guidelines';
import type { GuestPostSubmission } from '@/lib/types';

const packages: GuestPostSubmission['packageType'][] = [
  ...contributorPackages.map(pkg => pkg.packageType),
  'Enterprise Partner (Custom)',
];

export async function POST(req: NextRequest) {
  try {
    const { type, data: input } = await readJsonInput(req);
    const data = objectInput(input);

    if (type === 'guest_post') {
      let draftUrl: URL;
      try {
        draftUrl = new URL(textInput(data.draftUrl, 'Draft URL', 2048));
      } catch {
        throw new InputError('Enter a valid HTTPS draft URL.');
      }
      if (draftUrl.protocol !== 'https:' || draftUrl.username || draftUrl.password) {
        throw new InputError('Enter a valid HTTPS draft URL.');
      }
      const res = await submitGuestPost({
        title: textInput(data.title, 'Title', 255),
        draftUrl: draftUrl.href,
        authorName: textInput(data.authorName, 'Name', 128),
        authorEmail: emailInput(data.authorEmail),
        authorBio: textInput(data.authorBio, 'Author bio', 3000, false),
        packageType: choiceInput(data.packageType, 'package', packages),
        paymentMethod: textInput(data.paymentMethod, 'Payment method', 64, false),
      });
      return NextResponse.json({ success: true, submission: res });
    }

    if (type === 'ad_inquiry') {
      const res = await submitAdInquiry({
        companyName: textInput(data.companyName, 'Company name', 128),
        contactName: textInput(data.contactName, 'Contact name', 128),
        email: emailInput(data.email),
        budgetRange: textInput(data.budgetRange, 'Budget range', 64, false),
        campaignObjective: textInput(data.campaignObjective, 'Campaign objective', 128, false),
        message: textInput(data.message, 'Message', 5000, false),
      });
      return NextResponse.json({ success: true, inquiry: res });
    }

    if (type === 'contact') {
      const res = await submitContactMessage({
        name: textInput(data.name, 'Name', 128),
        email: emailInput(data.email),
        subject: textInput(data.subject, 'Subject', 255, false),
        department: choiceInput(data.department, 'department', ['General', 'Press', 'Tech Bug', 'Advertising']),
        message: textInput(data.message, 'Message', 5000),
      });
      return NextResponse.json({ success: true, message: res });
    }

    return NextResponse.json({ error: 'Invalid submission type' }, { status: 400 });
  } catch (error) {
    return inputErrorResponse(error, 'Could not send the submission. Please try again.');
  }
}
