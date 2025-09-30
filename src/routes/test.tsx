import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/test")({
  component: Page,
});

function Page() {
  return (
    <div className="flex flex-col gap-2 p-4 text-3xl">
      <p>Hello "/test"!</p>
      <Link to="/" preload={false} className="text-red-400">
        index page
      </Link>
    </div>
  );
}
