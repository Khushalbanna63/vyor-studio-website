import React from "react";
import { siteConfig } from "../config";
import { LegalPage, Ul, B, Mail } from "../components/LegalPage";

export const RefundPolicy: React.FC = () => (
  <LegalPage
    seoTitle={`Refund & Cancellation Policy | ${siteConfig.brandName}`}
    seoDescription={`Clear refund and cancellation terms for ${siteConfig.brandName} website design and development projects.`}
    pathname="/refund-policy"
    heading="Refund Policy"
    subtitle="Fair cancellation terms that protect both you and the time we reserve for your project."
    sections={[
      {
        heading: "Before work starts",
        body: (
          <p>
            If you cancel after paying the advance but before we start the discovery call or design, you get a{" "}
            <B>full refund</B> of the advance.
          </p>
        ),
      },
      {
        heading: "After the first design concept",
        body: (
          <p>
            If, after seeing the first design concept, you feel we are not the right fit, you can cancel before
            development starts. We refund <B>50% of your advance</B> and keep the other 50% for the design time already
            spent. You may not use the unpaid designs for your website.
          </p>
        ),
      },
      {
        heading: "After you approve the design",
        body: (
          <p>
            Once you approve the design and development starts, the advance is non-refundable, because that time is
            reserved only for your project. If you cancel at this stage you do not owe the balance. If you would like the
            work completed so far (to finish it elsewhere), we hand it over once the balance is paid.
          </p>
        ),
      },
      {
        heading: "After launch",
        body: (
          <p>
            After you approve the final website and pay the balance, payments are non-refundable. Any bug in our work
            is fixed free during your plan's support period.
          </p>
        ),
      },
      {
        heading: "If we cannot deliver",
        body: (
          <p>
            If we are unable to deliver what we agreed for reasons on our side, you get a full refund of everything paid
            for the work not delivered.
          </p>
        ),
      },
      {
        heading: "Add-ons and third-party costs",
        body: (
          <p>
            Add-ons are refunded on the same basis as the main project. Money spent on your behalf with your approval
            (for example a domain, premium plugin, stock image or font licence) cannot be refunded by us once purchased.
            Monthly maintenance can be stopped any time; the current month is not refunded.
          </p>
        ),
      },
      {
        heading: "How refunds are paid",
        body: (
          <p>
            Approved refunds are sent within 7 working days to the same bank account or UPI ID the payment came from,
            with a written note of the amount and reason.
          </p>
        ),
      },
      {
        heading: "How to ask",
        body: (
          <>
            <p>
              Message us on WhatsApp at <B>{siteConfig.whatsAppDisplay}</B> or email <Mail /> with your name and
              project. We reply within 2 working days.
            </p>
            <Ul>
              <li>This policy does not take away any right you have under the Consumer Protection Act, 2019.</li>
            </Ul>
          </>
        ),
      },
    ]}
  />
);
