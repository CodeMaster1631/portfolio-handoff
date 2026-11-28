import PortfolioLoader from "./portfolio-loader";

export default function RouteLoading() {
  if (process.env.ENABLE_ROUTE_LOADERS?.trim().toLowerCase() === "false") return null;

  return <PortfolioLoader />;
}
