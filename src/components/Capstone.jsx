import Brand from './Brand.jsx';
import { EMAIL, HOME_PATH } from '../data/site';

const PROOFPAD_REPO = 'https://github.com/ramaniarun2003/proofpad';

// The ProofPad case study. The body copy is ported as written from
// design-handoff/reference/capstone.html; the text comes from the team's final report.
export default function Capstone() {
  return (
    <div className="case">

      <header className="case__header">
        <div className="case__bar">
          <Brand href={HOME_PATH} />
          <nav className="case__nav" aria-label="Primary">
            <a href={HOME_PATH}>← Back home</a>
            <a href={PROOFPAD_REPO}>Repository ↗</a>
          </nav>
        </div>
      </header>

      <div className="case__top">
        <p className="label">Senior capstone, ECE 454, Fall 2026</p>
        <h1 className="case__title">ProofPad</h1>
        <p className="case__subtitle">An Android app that checks handwritten calculus, one step at a time.</p>
        <p className="case__byline">Ramani Arunachalam, Richard Lamb, and Icheng Lin<br />University of Wisconsin–Madison</p>
      </div>

      <div className="case__body">
        <main className="prose">

          <p className="lead">Students doing calculus by hand often wait days for feedback, and by then a mistake has turned into a habit. ProofPad gives that feedback right away. You photograph your work, and the app either walks you through the solution or checks your own steps and points to the one that went wrong.</p>

          <h2>Why we built it</h2>
          <p>Plenty of apps will solve a math problem for you. Photomath and Microsoft Math Solver take a photo and hand back their own solution. Symbolab and Wolfram Alpha show worked steps, but only from typed input. Mathpix reads handwriting into LaTeX and stops there.</p>
          <p>None of them read a page of your own handwriting and tell you whether each step you wrote holds up. That gap is what we set out to fill. ProofPad covers differentiation, integration, limits, and series convergence.</p>

          <h2>How it works</h2>
          <p>ProofPad is two pieces: an Android app and a Python backend. You line up your page inside a guide box and take the picture. The app straightens the photo and fixes the lighting on the phone, then sends it to our backend, which passes it to Mathpix to be read into LaTeX.</p>
          <p>Before anything is solved, you see the typeset result next to your original photo and can fix whatever was misread. That keeps a recognition error from being flagged later as a math mistake.</p>
          <p>From there it goes one of two ways. If the page is only a problem, the solver derives the answer and labels every step with the method it used, such as the product rule or u-substitution. If the page includes your own work, the verifier checks each step against the one before it and tells you where it breaks. Finished problems are saved on the phone, organized into folders, and can be exported as a PDF.</p>
          <figure>
            <img src="/img/proofpad/proofpad-modules.png" width="1647" height="552" alt="Diagram of ProofPad's modules: capture, preprocess, recognize, review, solve or verify, and export, colored by whether they run in the Android app, the Python backend, or Mathpix." />
            <figcaption>The modules, from our final report. Blue runs on the phone, green on our backend, and yellow is Mathpix.</figcaption>
          </figure>

          <h2>My part: the Android side</h2>
          <p>I handled the Android side: camera and capture, the review and results screens, the notebook UI, and onboarding.</p>
          <p>Capture is where the hardware meets the software. The camera gives you a tilted, unevenly lit photo of a page, and the recognizer needs clean, flat text. The app uses Android's CameraX for the camera and OpenCV on the device for the cleanup. It grayscales and blurs the image, runs Canny edge detection, takes the largest quadrilateral as the page border, warps the perspective to correct the tilt, and applies adaptive thresholding so that a change in lighting does not break a fixed black-and-white cutoff.</p>
          <figure>
            <img src="/img/proofpad/proofpad-capture-pipeline.png" width="1600" height="734" loading="lazy" alt="The capture pipeline shown on a real page: original photo, grayscale, blur, Canny edges, largest quadrilateral, mask, perspective warp, and adaptive threshold." />
            <figcaption>The capture and preprocessing pipeline, from our final report.</figcaption>
          </figure>
          <p>The screens are written in Kotlin and Jetpack Compose and styled like a notebook page: ruled paper, a red margin line, steps numbered in the margin, sticky notes for the explanations, and a stamp for the verdict. We wanted the result to read like the page you just wrote, not a settings menu.</p>
          <p>First launch opens on a composition-book cover, then a three-page guide, then a one-time handwriting setup where you copy five expressions so the app can get a feel for your writing. After that, it opens straight to the camera.</p>
          <figure>
            <img src="/img/proofpad/proofpad-app-screens.png" width="832" height="424" loading="lazy" alt="Four ProofPad screens: the composition-book first launch, the camera with its guide box, a verified result on ruled paper, and the gallery of saved problems." />
            <figcaption>First launch, capture, a verified result, and the gallery.</figcaption>
          </figure>

          <h2>What was hard</h2>
          <p><strong>Telling a recognition error from a math mistake.</strong> Mathpix sometimes read an x as a multiplication sign, confused a 2 with a z, or dropped a line break. The handwriting setup and an on-device correction map catch the recurring misreads, and the review screen lets you fix the rest before anything is checked.</p>
          <p><strong>Notation that leaves things out.</strong> SymPy read x(2 sin x) as a function call, not a product, so correct work failed verification until we added a pass that rewrites implicit multiplication before parsing. Our first version also split steps only at equals signs, which broke when students stacked expressions vertically without them, so we added line-break detection.</p>
          <p><strong>More than one right way to solve a problem.</strong> Comparing a student's steps against our own generated solution would reject valid alternatives. The verifier instead tests whether each expression is equivalent to the one before it. It simplifies the difference, then tries algebraic expansion and trigonometric identities, and finally evaluates both at several numerical points. It also names common mistakes, such as a flipped sign, a missing constant of integration, or a dropped chain-rule factor.</p>
          <p><strong>The network.</strong> Campus Wi-Fi isolates traffic between devices, so the phone could not reach the laptop running the backend. We got around it by running the backend over a USB cable, with a typed-in address as a fallback, and we hosted a cloud instance for testing off campus.</p>

          <h2>How we tested it</h2>
          <p>The Android app has 111 automated tests covering the gallery database, step verification, onboarding, and image preprocessing. The backend has 193 unit tests covering the individual solving rules and step verification. We also ran complete solutions through the whole system, using both correct work and work with deliberate errors, like a wrong sign or a missing constant of integration.</p>
          <p>Then we put it in front of people. Ten participants, all of whom had taken at least Calculus I, each ran four tasks. Capturing and reading a photo scored 4.8 out of 5, and checking a solution with a wrong step scored 4.4. Fixing a misread symbol was the weakest at 3.9. The app scored 79 out of 100 on the System Usability Scale, where the average is around 68, and participants rated their likelihood of recommending it at 8.2 out of 10.</p>
          <p>It was a convenience sample that skewed toward seniors, so a larger group of current calculus students would give a stronger read. Most participants named the step-by-step check as the best part. The weak spots were editing a misread equation and reading the explanation on a wrong step.</p>

          <h2>What we learned</h2>
          <blockquote>The hard part was never the math, which SymPy handles. It was reading real handwriting, and the fact that there is more than one right way to solve a problem.</blockquote>
          <p>If we did it over, we would design around recognition and step equivalence from day one instead of treating them as cleanup.</p>

          <h2>The team</h2>
          <p>The three of us contributed equally. I handled the Android side. Icheng Lin built the data layer, local storage, the gallery, PDF export, and the step verifier. Richard Lamb built the backend: the Mathpix connection, the parser, and the step generators. Once the photo-to-equation path worked, we split solving and checking across all three of us, and everybody wrote tests.</p>
          <p>We ran weekly sprints in a shared GitHub repository. Each feature lived on its own branch and was merged through a pull request once it passed tests, which kept the three of us from stepping on each other's changes.</p>
          <p>Next, I'm porting ProofPad to React Native with Expo, so one codebase can ship to both the App Store and Google Play.</p>
        </main>

        <aside className="facts" aria-label="Project facts">
          <dl>
            <dt className="label">My role</dt>
            <dd>Android: camera and capture, the review and results screens, the notebook UI, and onboarding</dd>
            <dt className="label">Team</dt>
            <dd>Ramani Arunachalam, Richard Lamb, and Icheng Lin</dd>
            <dt className="label">Course</dt>
            <dd>ECE 454, University of Wisconsin–Madison, Fall 2026</dd>
            <dt className="label label--ee">On the phone</dt>
            <dd>Kotlin, Jetpack Compose, CameraX, OpenCV, and Room</dd>
            <dt className="label label--cs">On the backend</dt>
            <dd>Python, FastAPI, SymPy, and the Mathpix API</dd>
            <dt className="label">Covers</dt>
            <dd>Differentiation, integration, limits, and series convergence</dd>
          </dl>
          <a className="btn" href={PROOFPAD_REPO}>View the repository ↗</a>
        </aside>
      </div>

      <footer className="case__footer">
        <div>
          <span>Built by Ramani Arunachalam. <a className="case__mail" href={`mailto:${EMAIL}`}>{EMAIL}</a></span>
          <a className="textlink" href={HOME_PATH}>← Back home</a>
        </div>
      </footer>
    </div>
  );
}
