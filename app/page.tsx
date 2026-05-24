import Input from "@/widgets/Input";
import Title from "@/widgets/Title";

const Page = () => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,#ecfdf5_0,#ffffff_42%,#f8fafc_100%)] px-4 py-10">
      <section className="w-full">
        <Title />
        <Input />
      </section>
    </main>
  );
};

export default Page;
