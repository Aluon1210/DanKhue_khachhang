import { redirect } from "next/navigation";

export default function ProductRoute() {
  redirect("/quan-tri?muc=san-pham");
}
