import HeroText from "./hero-text";
import HeroSpotlight from "./hero-spotlight";

export default function Hero() {
    return (
        <section className="hero" aria-labelledby="hero-title">
            <HeroText />
            <HeroSpotlight />
        </section>
    )
}