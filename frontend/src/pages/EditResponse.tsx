import { Trash2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { ResponseForm } from "../components/ResponseForm";
import { Button } from "../components/ui/button";
import { useDeleteResponse, usePoll, useUpdateResponse } from "../hooks/usePoll";

export function EditResponse() {
  const { slug = "", responseId = "" } = useParams();
  const navigate = useNavigate();
  const pollQuery = usePoll(slug);
  const updateMutation = useUpdateResponse(slug, responseId);
  const deleteMutation = useDeleteResponse(slug);

  if (pollQuery.isLoading) {
    return <main className="min-h-screen bg-paper p-6 text-ink">Loading response...</main>;
  }

  if (pollQuery.isError || !pollQuery.data) {
    return <main className="min-h-screen bg-paper p-6 text-ink">Poll not found.</main>;
  }

  const response = pollQuery.data.responses.find((item) => item.id === responseId);
  if (!response) {
    return <main className="min-h-screen bg-paper p-6 text-ink">Response not found.</main>;
  }

  return (
    <main className="min-h-screen bg-paper px-4 py-6 text-ink">
      <div className="mx-auto max-w-5xl space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold">{pollQuery.data.poll.title}</h1>
            <p className="mt-1 text-neutral-600">Editing {response.name}</p>
          </div>
          <Button
            type="button"
            variant="secondary"
            disabled={deleteMutation.isPending}
            onClick={async () => {
              await deleteMutation.mutateAsync(response.id);
              navigate(`/p/${slug}`);
            }}
          >
            <Trash2 className="h-4 w-4" />
            Delete response
          </Button>
        </header>

        <ResponseForm
          data={pollQuery.data}
          title={`Editing ${response.name}`}
          resetKey={response.id}
          initialName={response.name}
          initialVotes={response.votes}
          submitLabel="Save response"
          isSubmitting={updateMutation.isPending}
          onSubmit={async (payload) => {
            await updateMutation.mutateAsync(payload);
            navigate(`/p/${slug}`);
          }}
        />
      </div>
    </main>
  );
}
