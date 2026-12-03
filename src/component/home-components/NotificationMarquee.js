"use client";

export default function NotificationMarquee({ notifications }) {
  return (
    <div className="home-marquee-slide">
      <div className="home-marquee-left">Notification</div>
      <marquee
        behavior="scroll"
        direction="left"
        scrollamount="5"
        onMouseEnter={(event) => event.currentTarget.stop()}
        onMouseLeave={(event) => event.currentTarget.start()}
      >
        {notifications.map((notification, index) => (
          <a key={index} href={notification.link} target="_blank">
            {notification.text}
          </a>
        ))}
      </marquee>
    </div>
  );
}
