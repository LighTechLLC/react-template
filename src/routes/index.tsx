import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="flex flex-col gap-2 p-4 text-3xl">
      <p>Hello "/"!</p>
      <Link to="/test" preload={false} className="text-red-400">
        test page
      </Link>
    </div>
  );
}
