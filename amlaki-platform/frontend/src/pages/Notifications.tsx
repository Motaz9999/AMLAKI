import { Feed } from "@/components/features/Notifications";
export default function Notifications() {
  return (
    <>
      <h1 className="text-3xl mb-6">Notifications</h1>
      <section className="panel overflow-hidden">
        <Feed />
      </section>
    </>
  );
}
