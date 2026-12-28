import { Tabs, Accordion } from "radix-ui";
import {
  Building2,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  FileText,
  KeyRound,
  ReceiptText,
  UsersRound,
  Wrench,
} from "lucide-react";
import { SampleData } from "./PortfolioPreview";
import {
  OwnerSample,
  IncomeSample,
  PropertySample,
  LeaseSample,
  RepairSample,
  TenantSample,
} from "./RentalSamples";

export function Features() {
  return (
    <section id="features" className="scroll-mt-10 py-16 md:py-24">
      <h2 className="text-3xl sm:text-4xl lg:text-5xl tracking-[-.04em] text-balance">
        One place for every rental.
      </h2>
      <SampleData>
        {(data) => (
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4 mt-9">
            <article className="panel bg-muted/50 p-5 sm:p-7 lg:col-span-3 flex flex-col">
              <Building2 size={22} />
              <h3 className="text-xl mt-4">Properties and units</h3>
              <p className="sub mt-2 mb-6">
                See which homes are occupied and which are ready for a new
                tenant.
              </p>
              <div className="mt-auto">
                <PropertySample rental={data.rental} />
              </div>
            </article>
            <article className="panel bg-muted/50 p-5 sm:p-7 lg:col-span-2 flex flex-col">
              <FileText size={22} />
              <h3 className="text-xl mt-4">Lease management</h3>
              <p className="sub mt-2 mb-6">
                Keep rent, renewal dates and signed contracts together.
              </p>
              <div className="mt-auto">
                <LeaseSample rental={data.rental} />
              </div>
            </article>
            <article className="panel bg-muted/50 p-5 sm:p-7 lg:col-span-2 flex flex-col">
              <Wrench size={22} />
              <h3 className="text-xl mt-4">Maintenance requests</h3>
              <p className="sub mt-2 mb-6">
                Follow each repair from the tenant’s first photo to the final
                fix.
              </p>
              <div className="mt-auto">
                <RepairSample rental={data.rental} />
              </div>
            </article>
            <article className="panel bg-muted/50 p-5 sm:p-7 lg:col-span-3 flex flex-col">
              <ChartNoAxesCombined size={22} />
              <h3 className="text-xl mt-4">Rental income</h3>
              <p className="sub mt-2 mb-6">
                See how much rent came in and compare it with last month.
              </p>
              <div className="mt-auto rounded-lg border bg-background p-4">
                <IncomeSample data={data} />
              </div>
            </article>
          </div>
        )}
      </SampleData>
    </section>
  );
}
const audiences = [
  {
    label: "Property owners",
    title: "Know what needs your attention.",
    tasks: [
      "Find vacant units across buildings.",
      "Review rent receipts and overdue payments.",
      "Update tenants when repairs are underway.",
    ],
    Sample: OwnerSample,
  },
  {
    label: "Tenants",
    title: "Keep track of your home.",
    tasks: [
      "Check your lease and the next rent date.",
      "Share a bank transfer receipt with your owner.",
      "Report a repair and follow its progress.",
    ],
    Sample: TenantSample,
  },
];
export function Audiences() {
  return (
    <section className="border-y bg-muted/40">
      <Tabs.Root
        defaultValue={audiences[0].label}
        className="max-w-6xl mx-auto px-5 sm:px-8 py-16 md:py-24"
      >
        <h2 className="text-center font-semibold text-3xl sm:text-4xl lg:text-5xl tracking-[-.04em] text-balance">
          Both sides of the lease.
        </h2>
        <Tabs.List
          aria-label="Choose a perspective"
          className="mx-auto w-fit mt-7 grid grid-cols-2 rounded-xl bg-muted border p-1"
        >
          {audiences.map(({ label }) => (
            <Tabs.Trigger
              key={label}
              value={label}
              className="rounded-lg min-h-11 px-2 sm:px-5 text-sm font-medium text-muted-foreground data-[state=active]:text-foreground data-[state=active]:bg-card data-[state=active]:shadow-sm hover:text-foreground transition-colors"
            >
              {label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {audiences.map(({ label, title, tasks, Sample }) => (
          <Tabs.Content
            key={label}
            value={label}
            className="grid gap-8 md:grid-cols-2 items-center max-w-4xl mx-auto mt-9 md:mt-12"
          >
            <div>
              <h3 className="text-2xl md:text-3xl text-balance mb-6">
                {title}
              </h3>
              <ul className="grid gap-4">
                {tasks.map((task) => (
                  <li
                    key={task}
                    className="flex gap-3 text-sm sm:text-base text-muted-foreground"
                  >
                    <Check
                      size={17}
                      className="shrink-0 mt-1 text-foreground"
                    />
                    {task}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid items-center md:min-h-84">
              <SampleData>
                {(data) => <Sample rental={data.rental} />}
              </SampleData>
            </div>
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </section>
  );
}
const workflow = [
  {
    Icon: KeyRound,
    title: "Add your properties",
    detail: "Create a building and list its available units.",
  },
  {
    Icon: UsersRound,
    title: "Connect your tenants",
    detail: "Assign a tenant to a unit and set the lease terms.",
  },
  {
    Icon: ReceiptText,
    title: "Confirm rent payments",
    detail: "Review receipts from tenants and record the rent you collect.",
  },
];
export function Workflow() {
  return (
    <section id="how-it-works" className="scroll-mt-10 py-16 md:py-24">
      <h2 className="text-3xl sm:text-4xl lg:text-5xl tracking-[-.04em]">
        How It Works
      </h2>
      <ol className="mt-10 grid md:grid-cols-3 gap-7 md:gap-10">
        {workflow.map(({ Icon, title, detail }) => (
          <li
            key={title}
            className="relative flex gap-4 md:block after:absolute after:bg-border after:w-px after:top-12 after:-bottom-7 after:left-6 md:after:top-6 md:after:left-12 md:after:h-px md:after:w-[calc(100%-0.5rem)] last:after:hidden"
          >
            <span className="size-12 shrink-0 rounded-full border grid place-items-center">
              <Icon size={21} />
            </span>
            <div>
              <h3 className="md:mt-5 text-lg">{title}</h3>
              <p className="sub mt-2 max-w-xs">{detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
const questions = [
  [
    "What is AMLAKI?",
    "AMLAKI brings rental properties, leases, payments and repairs together for owners and tenants. This preview uses sample records so you can explore the workspace.",
  ],
  [
    "Can I manage multiple properties?",
    "The owner workspace is designed for multiple buildings. Each building has its own units, leases and occupancy records.",
  ],
  [
    "How do tenants get access?",
    "The owner creates a tenant account and connects it to a lease. Tenants see their own rental details. Public sign-up in this demo creates an owner account.",
  ],
  [
    "How are rent payments tracked?",
    "Each lease sets the rent schedule. Owners can record cash payments or confirm transfer receipts from tenants. The demo does not move money.",
  ],
  [
    "Can tenants report maintenance issues?",
    "The tenant workflow lets renters describe an issue, attach photos and follow the owner’s progress through to completion.",
  ],
  [
    "Can I use AMLAKI on my phone?",
    "Yes. Open AMLAKI in your mobile browser. You can try the demo, manage your profile and check notifications without installing an app.",
  ],
];
export function FAQ() {
  return (
    <section
      id="faq"
      className="scroll-mt-10 border-t grid lg:grid-cols-[2fr_3fr] gap-7 lg:gap-16 py-16 md:py-24"
    >
      <h2 className="text-3xl sm:text-4xl lg:text-5xl tracking-[-.04em] text-balance">
        Frequently asked questions
      </h2>
      <Accordion.Root type="single" collapsible>
        {questions.map(([question, answer]) => (
          <Accordion.Item key={question} value={question} className="border-b">
            <Accordion.Header>
              <Accordion.Trigger className="w-full group flex justify-between items-center gap-5 py-5 font-sans font-medium text-left tracking-normal hover:text-muted-foreground transition-colors">
                {question}
                <ChevronDown
                  size={18}
                  className="shrink-0 group-data-[state=open]:rotate-180"
                />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content className="sub pb-5 pr-5">
              {answer}
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </section>
  );
}
