const paths = {
  download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  send: "m22 2-7 20-4-9-9-4L22 2ZM22 2 11 13",
  retry: "M3 10a9 9 0 1 1 2 8m-2-8V4m0 6h6",
};

export default function ButtonIcon({ name }) {
  if (name === "whatsapp") {
    return <span aria-hidden="true" className="size-4 shrink-0 bg-current [mask:url(https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.1/icons/whatsapp.svg)_center/contain_no-repeat]" />;
  }

  return (
    <svg aria-hidden="true" className="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
