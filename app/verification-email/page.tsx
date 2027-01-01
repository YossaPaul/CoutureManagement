import VerificationForm from "./verification-form";

export const metadata = {
  title: "Vérification de l'adresse e-mail | CoutureFlow",
  robots: { index: false, follow: false },
};

export default async function VerificationEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const params = await searchParams;
  const initialEmail = typeof params.email === "string" ? params.email : "";

  return (
    <main className="authPage">
      <section className="authCard">
        <a className="authBrand" href="/"><span className="brandmark">CF</span>CoutureFlow</a>
        <p className="eyebrow">DERNIÈRE ÉTAPE</p>
        <h1 className="authTitle">Vérifiez votre adresse e-mail</h1>
        <p className="sub">Un e-mail de confirmation a été envoyé. Ouvrez-le et cliquez sur le lien pour activer votre compte. Pensez à vérifier vos courriers indésirables.</p>
        <VerificationForm initialEmail={initialEmail} />
        <p className="authFoot">Si vous n'avez pas demandé de compte CoutureFlow, vous pouvez ignorer cet e-mail.</p>
      </section>
    </main>
  );
}
