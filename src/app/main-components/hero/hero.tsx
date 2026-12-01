import HeroText from "./hero-text";
import HeroSpotlight from "./hero-spotlight";
import { SpotlightVideo } from "../types/types";

export default function Hero() {
    return (
        <section className="hero" aria-labelledby="hero-title">
            <HeroText />
            <HeroSpotlight />
        </section>
    )
}