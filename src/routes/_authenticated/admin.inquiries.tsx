import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { toast } from "sonner";
import { listAdminEnquiries, retryEnquiryEmail } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/inquiries")({ component: Inquiries });

function Inquiries() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-inquiries"],
    queryFn: () => listAdminEnquiries(),
  });

  const retry = useMutation({
    mutationFn: async (id: string) => {
      const res = await retryEnquiryEmail({ data: { id } });
      if (!res.ok) throw new Error(res.error);
    },
    onSuccess: () => {
      toast.success("Email notification sent");
      qc.invalidateQueries({ queryKey: ["admin-inquiries"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div>
      <h1 className="display text-4xl">Inquiries</h1>
      {isLoading && <p className="mt-s4 text-muted-foreground">Loading…</p>}
      {error && <p className="mt-s4 text-destructive">Could not load inquiries.</p>}
      {data?.length === 0 && (
        <p className="mt-s4 border-t py-s3 text-muted-foreground">No inquiries yet.</p>
      )}
      <ul className="mt-s4">
        {data?.map((q) => (
          <li key={q.id}>
            <details className="border-t py-s2">
              <summary className="flex cursor-pointer list-none flex-col gap-1 sm:flex-row sm:justify-between">
                <span>
                  <span className="text-lg">{q.full_name}</span>
                  {q.company_name && (
                    <span className="text-muted-foreground"> · {q.company_name}</span>
                  )}
                </span>
                <span className="text-sm text-muted-foreground">
                  {format(new Date(q.created_at), "d MMM yyyy, HH:mm")} · Email:{" "}
                  <span className="font-medium">{q.delivery_status}</span>
                </span>
              </summary>
              <dl className="mt-s2 grid gap-2 text-sm sm:grid-cols-[10rem_1fr]">
                <dt className="text-muted-foreground">Source</dt>
                <dd>{q.source}</dd>
                <dt className="text-muted-foreground">Email</dt>
                <dd>
                  <a className="link-underline" href={`mailto:${q.email}`}>
                    {q.email}
                  </a>
                </dd>
                {q.phone && (
                  <>
                    <dt className="text-muted-foreground">Phone</dt>
                    <dd>{q.phone}</dd>
                  </>
                )}
                {q.entity_type && (
                  <>
                    <dt className="text-muted-foreground">Entity type</dt>
                    <dd>{q.entity_type}</dd>
                  </>
                )}
                {q.jurisdiction && (
                  <>
                    <dt className="text-muted-foreground">Jurisdiction</dt>
                    <dd>{q.jurisdiction}</dd>
                  </>
                )}
                {q.service_interest && (
                  <>
                    <dt className="text-muted-foreground">Service</dt>
                    <dd>{q.service_interest}</dd>
                  </>
                )}
                <dt className="text-muted-foreground">Message</dt>
                <dd className="whitespace-pre-wrap">{q.message}</dd>
                {q.email_error && (
                  <>
                    <dt className="text-muted-foreground">Delivery note</dt>
                    <dd className="text-destructive">{q.email_error}</dd>
                  </>
                )}
              </dl>
              {q.delivery_status !== "sent" && (
                <button
                  type="button"
                  className="btn btn-outline mt-s2 min-h-10"
                  disabled={retry.isPending}
                  onClick={() => retry.mutate(q.id)}
                >
                  {retry.isPending ? "Retrying…" : "Retry email notification"}
                </button>
              )}
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}
