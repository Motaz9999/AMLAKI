import { useNavigate } from "react-router";
import {
  useSpace,
  Title,
  Go,
  Edit,
  Editor,
  Listing,
  Panel,
  Status,
  Download,
  images,
  type Control,
} from "@/components/features/WorkspaceUI";
import {
  dateLabel,
  leaseStatus,
  openTicket,
  type Action,
} from "@/services/domain";
import { ErrorPage } from "@/pages/Errors";

export default function Maintenance() {
  const { base, data: d, id, session, location } = useSpace();
  const owner = session.role === "owner",
    path = base + "/maintenance";
  const active = d.leases.filter((l) => leaseStatus(l) === "Active");
  const navigate = useNavigate();
  if (id === "new" && !owner) {
    return (
      <>
        <Title title="Create request" back={path} />
        <div className="max-w-xl">
          <Panel title="Issue details">
            {active.length ? (
              <Editor
                fields={[
                  {
                    key: "lease",
                    label: "Unit",
                    choices: active.map((l) => [l.id, location(l.id)]),
                    initial: active[0]?.id,
                  },
                  { key: "title", label: "Issue title" },
                  {
                    key: "category",
                    label: "Category",
                    choices: [
                      "Plumbing",
                      "Electrical",
                      "Heating & cooling",
                      "Appliances",
                      "Other",
                    ],
                  },
                  {
                    key: "priority",
                    label: "Priority",
                    choices: ["Low", "Normal", "High"],
                    initial: "Normal",
                  },
                  {
                    key: "description",
                    label: "Description",
                    type: "textarea",
                  },
                ]}
                accept={images}
                submit="Send request"
                done={() => navigate(path)}
                build={(v, photo) => ({
                  kind: "ticket",
                  value: {
                    lease: v.lease,
                    title: v.title,
                    category: v.category,
                    priority: v.priority,
                    description: v.description,
                    photo,
                  },
                })}
              />
            ) : (
              <p className="sub">
                Connect an active lease before creating a request.
              </p>
            )}
          </Panel>
        </div>
      </>
    );
  }
  if (id) {
    const ticket = d.tickets.find((t) => t.id === id);
    if (!ticket) return <ErrorPage />;
    function update(
      action: Extract<Action, { kind: "progress" }>["action"],
      label: string,
      prompt: string,
      primary = false,
    ) {
      const fields: Control[] =
        action === "Start"
          ? []
          : [{ key: "note", label: prompt, type: "textarea" }];
      if (action === "Complete")
        fields.push({
          key: "cost",
          label: "Private repair cost (JOD)",
          type: "number",
          min: 0,
          step: 0.01,
          optional: true,
        });
      return (
        <Edit
          label={label}
          primary={primary}
          hint={
            action === "Start"
              ? "Move this ticket to In progress."
              : action === "Complete"
                ? "Close the ticket and add any repair cost to expenses."
                : undefined
          }
          fields={fields}
          submit="Save update"
          build={(v) => ({
            kind: "progress",
            id: ticket!.id,
            action,
            note: v.note || "",
            cost: v.cost ? +v.cost : undefined,
          })}
        />
      );
    }
    return (
      <>
        <Title
          back={path}
          title={ticket.title}
          detail={ticket.id + " · " + location(ticket.lease)}
        >
          <Status value={ticket.status} />
        </Title>
        <div className="grid xl:grid-cols-2 gap-5 items-start">
          <Panel
            title={ticket.category + " · " + ticket.priority + " priority"}
          >
            <p className="text-sm whitespace-pre-wrap">{ticket.description}</p>
            {ticket.photo && (
              <>
                <img
                  className="mt-4 rounded-lg max-h-60"
                  src={ticket.photo.url}
                  alt="Issue submitted by tenant"
                />
                <Download file={ticket.photo} />
              </>
            )}
            {openTicket(ticket) && (
              <div className="mt-5 flex flex-wrap gap-2">
                {owner &&
                  ticket.status === "New" &&
                  update("Start", "Start work", "", true)}
                {owner &&
                  ticket.status === "In progress" &&
                  update("Complete", "Complete repair", "Resolution", true)}
                {update("Comment", "Add update", "Update")}
                {update("Cancel", "Cancel ticket", "Reason for cancellation")}
              </div>
            )}
          </Panel>
          <Panel title="Ticket history">
            <ol className="divide-y">
              {ticket.history.map((item, index) => (
                <li key={index} className="py-3 first:pt-0 last:pb-0">
                  <p className="sub">
                    {item.author} · {dateLabel(item.date)}
                  </p>
                  <p className="text-sm mt-1">{item.text}</p>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </>
    );
  }
  return (
    <>
      <Title
        title={owner ? "Maintenance tickets" : "Maintenance requests"}
        detail="Track requests, updates and completed repairs."
      >
        {!owner && (
          <Go primary to={path + "/new"}>
            Create request
          </Go>
        )}
      </Title>
      <Listing
        heads={["Ticket", "Unit", "Category", "Priority", "Status", "Actions"]}
        empty="No maintenance requests yet."
        rows={d.tickets.map((t) => ({
          id: t.id,
          search: [
            t.id,
            t.title,
            t.category,
            t.status,
            t.priority,
            location(t.lease),
          ].join(" "),
          cells: [
            <div>
              {t.title}
              <p className="sub">{t.id}</p>
            </div>,
            location(t.lease),
            t.category,
            <Status value={t.priority} />,
            <Status value={t.status} />,
            <Go to={path + "/" + t.id}>Details</Go>,
          ],
        }))}
      />
    </>
  );
}
