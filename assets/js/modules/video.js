
export function initializeHeroVideo() {
    const video = document.getElementById("heroVideo");

    if (!video) return;

    video.muted = true;

    const playVideo = async () => {
        try {
            await video.play();
        } catch (error) {
            console.warn(
                "Video autoplay unavailable:",
                error.message
            );
        }
    };

    video.addEventListener("loadeddata", () => {
        console.log("WildGuard video loaded successfully");
    });

    video.addEventListener("error", () => {
        console.error(
            "Unable to load the homepage video.",
            video.error
        );
    });

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            video.pause();
        } else {
            playVideo();
        }
    });

    playVideo();
}
