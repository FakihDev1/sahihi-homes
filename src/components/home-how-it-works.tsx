"use client";

export function HomeHowItWorks() {
  const steps = [
    {
      num: "01",
      title: "Free Listing & Legal Document Audit",
      desc: "List with your own photos at no cost. Submitting a valid Title Deed, Sheha letter, and Survey Plan earns the Direct Verified badge. Optional 4K drone & HDR photography is arranged via WhatsApp.",
    },
    {
      num: "02",
      title: "Transparent Offers in One Desk",
      desc: "Buyers submit structured offers with deposit and financing terms. Sellers compare bids side by side in the Seller Portal and accept the strongest offer with one click.",
    },
    {
      num: "03",
      title: "Advocate Signing & Registry Handoff",
      desc: "Once accepted, verified deeds and ID records are prepared for wet-ink advocate signing and ZanLIS / Commission for Lands submission, tracked across 5 clear milestones.",
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-4">
      <div className="border-t border-[#E6E0D6] pt-10 space-y-6">
        <div className="max-w-xl space-y-1">
          <h2 className="text-xl font-bold text-[#0F294E] tracking-tight">
            How Sahihi Homes works
          </h2>
          <p className="text-sm text-slate-600">
            Built to remove land-title risk for buyers and sellers in Zanzibar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step) => (
            <div
              key={step.num}
              className="border-t-2 border-[#0F294E]/15 pt-4 space-y-2"
            >
              <div className="text-xs font-bold tracking-widest text-[#B68B36]">
                {step.num}
              </div>
              <h3 className="font-semibold text-base text-[#0F294E]">
                {step.title}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
