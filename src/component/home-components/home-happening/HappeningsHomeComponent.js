// components/home-components/EventsGrid/index.js
"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Grid, Pagination, Autoplay } from "swiper/modules";
import { WEB_URL } from "@/config/config";
import "swiper/css";
import "swiper/css/grid";
import "swiper/css/pagination";
import styles from "./happening.module.css";

const fallbackData = {
  title:
    '<span class="dark-blue-text">WHAT’S </span> <span class="blue-text">HAPPENING</span> <span class="dark-blue-text">@JSS NOIDA</span>',
  subtitle: "HAPPENINGS",
  happenings: [
    {
      title: "TECHTONIC SUMMIT: IDEAS THAT SHAKE THE FUTURE",
      image: "/images/home-page/seven-dummy-img.png",
      alt_text: "IDEAS THAT SHAKE THE FUTURE",
      slug: "techtonic-summit-ideas-that-shake-the-future",
    },
    {
      title: "SmashZone League: The Ultimate Badminton Battle",
      event_date_from: "October 04, 2024",
      image: "/images/home-page/seven-dummy-img.png",
      alt_text: "IDEAS THAT SHAKE THE FUTURE",
      slug: "techtonic-summit-ideas-that-shake-the-future",
    },
    {
      title: "Smart Energy Council: Powering Australia's Renewable Future",
      event_date_from: "October 11, 2024",
      image: "/images/home-page/seven-first-logo.png",
      alt_text: "IDEAS THAT SHAKE THE FUTURE",
      slug: "techtonic-summit-ideas-that-shake-the-future",
    },
    {
      title: "SUMMER BEATS FESTIVAL 2025",
      image: "/images/home-page/seven-last-banner.png",
      alt_text: "IDEAS THAT SHAKE THE FUTURE",
      slug: "techtonic-summit-ideas-that-shake-the-future",
    },
    {
      title: "Business Today CODESTORM 2.0",
      event_date_from: "October 16, 2024",
      image: "/images/home-page/seven-second-logo.png",
      alt_text: "IDEAS THAT SHAKE THE FUTURE",
      slug: "techtonic-summit-ideas-that-shake-the-future",
    },
    {
      title: "Smart Energy Council: Powering Australia's Renewable Future",
      event_date_from: "October 16, 2024",
      image: "/images/home-page/seven-first-logo.png",
      alt_text: "IDEAS THAT SHAKE THE FUTURE",
      slug: "techtonic-summit-ideas-that-shake-the-future",
    },
  ],
};

export default function EventsGrid({ data }) {
  const eventsData = data || fallbackData;

  const cards = (eventsData.happenings || [])
    .filter((item) => item.title && item.image)
    .slice(0, 6);

  const renderCard = (item) => (
    <div className="custom-card">
      <div className="card-img">
        <Image
          src={item.image}
          alt={item.alt_text || item.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 991px) 50vw, 33vw"
        />
      </div>
      <div className="card-content">
        {item.event_date_from && <p>{item.event_date_from}</p>}
        <h3>{item.title}</h3>
      </div>
      {item.slug && (
        <Link
          href={`${WEB_URL}happenings/${item.slug}`}
          className={styles.full_link}
          aria-label={`View event: ${item.title}`}
        />
      )}
    </div>
  );

  return (
    <section className={`${styles.eventSection} homepage_happenings`}>
      <div className="container">
        {/* Desktop and tablet */}
        <div
          className={`happining-sec ${styles.desktopView}`}
          data-aos="fade-up"
          data-aos-delay="100"
        >
          <div className={styles.header}>
            <p className={styles.headerSmall}>{eventsData.subtitle}</p>
            <h2
              className={styles.headerTitle}
              dangerouslySetInnerHTML={{ __html: eventsData.title }}
              data-aos="fade-up"
              data-aos-delay="200"
            />
          </div>

          <div className="card-wrapper">
            {cards.map((item, index) => (
              <React.Fragment key={`${item.slug}-${index}`}>
                {renderCard(item)}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Mobile slider */}
        <div className={styles.mobileView}>
          {cards.length > 0 && (
            <>
              <p className={`${styles.headerSmall} text-center`}>
                {eventsData.subtitle}
              </p>
              <div className="hpp_card-wrapper">
                <Swiper
                  className="hpp_crd"
                  slidesPerView={1}
                  slidesPerGroup={1}
                  grid={{ rows: 2, fill: "row" }}
                  spaceBetween={30}
                  loop={cards.length > 2 && cards.length % 2 === 0}
                  pagination={{ clickable: true }}
                  autoplay={{
                    delay: 3000, // slide every 3 seconds
                    disableOnInteraction: false, // keep running after swipe/click
                    pauseOnMouseEnter: true, // pause on hover
                  }}
                  speed={800}
                  modules={[Grid, Pagination, Autoplay]}
                >
                  {cards.map((item, index) => (
                    <SwiperSlide key={`${item.slug}-${index}`}>
                      {renderCard(item)}
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>
            </>
          )}
        </div>

        {/* One button for all screen sizes */}
        <div className="happening-readmore">
          <Link href="/happenings">View More</Link>
        </div>
      </div>

      <style jsx global>{`
        .homepage_happenings .card-wrapper {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 2.5rem;
          margin: 3rem 0;
        }

        .homepage_happenings .custom-card {
          position: relative;
          height: 100%;
          overflow: hidden;
          background: #fff;
          border: 1px solid #eee;
          border-radius: 1.2rem;
          transition: transform 0.3s ease;
        }

        .homepage_happenings .custom-card:hover {
          transform: translateY(-5px);
        }

        .homepage_happenings .card-img {
          position: relative;
          height: 35rem;
        }

        .homepage_happenings .card-img img {
          object-fit: cover;
        }

        .homepage_happenings .card-content {
          padding: 2rem;
        }

        .homepage_happenings .card-content h3 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          margin-bottom: 1.4rem;
          font: var(--font-18);
          line-height: 1.4;
          letter-spacing: 0;
          color: var(--color-black);
        }

        .homepage_happenings .card-content p {
          margin: 0.8rem 0 1rem;
          font: var(--font-16);
          color: #333;
        }

        .homepage_happenings .hpp_card-wrapper {
          margin-top: 2rem;
        }

        /* room for the pagination dots below the cards */
        .homepage_happenings .hpp_crd {
          padding-bottom: 4rem;
        }

        .homepage_happenings .hpp_crd .swiper-slide {
          height: auto;
        }

        .homepage_happenings .happening-readmore {
          margin-bottom: 3rem;
          text-align: center;
        }

        .homepage_happenings .happening-readmore a {
          display: inline-block;
          margin-top: 1rem;
          padding: 0.9rem 1.5rem;
          border-radius: 5rem;
          background-color: var(--color-100);
          font: var(--font-16);
          font-family: var(--font-notosans);
          font-weight: 400;
          color: var(--color-4e);
        }

        @media (max-width: 991px) {
          .homepage_happenings .card-wrapper {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
      `}</style>
    </section>
  );
}