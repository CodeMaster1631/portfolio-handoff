import { profile } from "@/content/profile";
import Image from "next/image";

export default function MyProfile() {
    return (
        <section className="home-section" id="profile" aria-labelledby="profile-title">
            <header className="profile-heading">
                <p className="section-badge">Beyond the code</p>
                <h2 className="section-title" id="profile-title">My profile<span>.</span></h2>
            </header>
            <div className="profile-grid">
                <div className="profile-copy">
                    <h3>A little about me.</h3>
                    <p>{profile.bio}</p>
                    {profile.hobbies.length > 0 && (
                        <div className="profile-interests">
                            <h4>Outside technology</h4>
                            <ul className="profile-hobbies">
                                {profile.hobbies.map(({ label, icon: Icon }) => (
                                    <li className="badge" key={label}>
                                        <Icon size={14} aria-hidden="true" />
                                        {label}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
                <div className="portrait">
                    {profile.portrait ? (
                        <Image
                            src={profile.portrait.src}
                            alt={profile.portrait.alt}
                            fill
                            sizes="(max-width: 508px) calc(100vw - 48px), (max-width: 767px) 460px, (max-width: 1248px) 40vw, 475px"
                        />
                    ) : (
                        <span className="eyebrow">Portrait coming soon</span>
                    )}
                </div>
            </div>
        </section>
    )
}