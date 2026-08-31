import { getProductsForHomepage } from "@/lib/serverProducts";
import Menu from "./Menu";

export default async function MenuSection() {
  const products = await getProductsForHomepage();
  return <Menu initialProducts={products} />;
}
