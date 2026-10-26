const promisesData = [
  {
    title: "Chunky, not perfect",
    description: "Rough cookies, fudgy brownies, and generous muffins",

    pic: "/svgs/cookie.svg",
  },
  {
    title: "Same Day Delivery",
    description: "Warm, fresh treats delivered right to your door in hours.",

    pic: "/svgs/truck.svg",
    isLargeIcon: true,
  },
  {
    title: "Quality Ingredients",
    description: "Real butter, premium cocoa, nothing weird.",

    pic: "/svgs/wheat.svg",
    isSmallIcon: true,
  },
];

export default function Features() {
  return (
    <section className="w-full bg-[#F8D5DD] py-12 px-6 md:px-12 text-[#3E2723] font-fredoka">
      <div className="mx-auto max-w-5xl flex flex-col items-center mt-5 mda:mt-16">
        {/* Pill Badge */}
        <p className="inline-flex items-center rounded-full bg-white px-4 py-1.5 font-fredoka text-xs lg:text-sm tracking-[0.8px] font-bold text-[#3E2723]">
          OUR LITTLE PROMISES
        </p>

        {/* Main Heading */}
        <h1 className="mt-5 font-dynapuff font-bold text-4xl sm:text-5xl lg:text-6xl tracking-[-1px] leading-[1.05em] text-bakery-darkest text-center">
          Why You'll Love
          <br />
          Our Goodies.
        </h1>

        {/* 3-Column Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12 w-full max-w-4xl mt-10 sm:mt-16">
          {promisesData.map((item, index) => {
            return (
              <div
                key={index}
                className="flex flex-col items-center justify-center text-lefta"
              >
                {/* Circular Icon Container */}
                <div className="w-14 h-14 rounded-full bg-[#fff] flex items-center justify-center mb-4 sm:mb-6 text-[#3E2723]">
                  <img
                    src={item.pic}
                    alt={item.title}
                    className={`h-auto w-7 sm:w-7 md:w-8 object-contain ${
                      item.isSmallIcon
                        ? "scale-95"
                        : item.isLargeIcon
                          ? "scale-110"
                          : ""
                    }`}
                  />
                </div>

                {/* Promise Title */}
                <h3 className="font-dynapuff text-lg sm:text-xl font-bold text-[#3E2723] mb-3">
                  {item.title}
                </h3>

                {/* Promise Description */}
                <p className="text-base sm:text-lg font-medium text-[#3E2723]/90 leading-snug md:leading-normal text-center">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
