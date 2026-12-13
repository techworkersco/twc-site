import { Data } from "./types.ts";

export const data = {
  title: "Join Us",
};

export const render = ({ chapters }: Data) => {
  const xs = chapters.filter((x) => x.active);
  xs.sort((a, b) => a.text.localeCompare(b.text));

  const chapterOptions = xs.map((x) => (
    <option value={x.text.replaceAll(" ", "-").toLowerCase()}>{x.text}</option>
  ));

  return (
    <main class="plain">
      <header>
        <h1>Join us</h1>
      </header>

      <p class="callout">
        Our Slack is governed by the principles and rules in our{" "}
        <a href="/community-guide">Community Guide.</a>
        <br />
        By joining, you agree to follow them.
      </p>

      <form
        name="signup-global-extended"
        method="POST"
        data-netlify="true"
        action="/welcome"
        netlify-honeypot="bot-field"
      >
        <p class="h5">Please provide the following:</p>

        <div style="display: none;">
          <label>
            <strong>Don’t fill this out if you’re human:</strong>
          </label>
          <input name="bot-field" />
        </div>

        <div class="column">
          <label for="email">
            <strong>Email:</strong>
          </label>
          <input
            id="email"
            type="email"
            required
            name="email"
            placeholder="mail@example.com"
          />
        </div>

        <div class="row">
          <div class="column">
            <label for="first-name">
              <strong>First Name:</strong>
            </label>
            <input
              id="first-name"
              maxlength="100"
              required
              name="first-name"
              placeholder="John"
            />
          </div>

          <div class="column">
            <label for="last-name">
              <strong>Last Name</strong> (optional):
            </label>
            <input
              id="last-name"
              maxlength="100"
              name="last-name"
              placeholder="Doe"
            />
          </div>
        </div>

        <fieldset>
          <legend>
            <strong>Please provide two links to your social media.</strong>
          </legend>
          <p id="social-description">
            We need a way to validate that you meet{" "}
            <a href="/community-guide#membership">
              the membership requirements laid out in our community guide.
            </a>{" "}
            LinkedIn is preferred, but anything that allows us to verify that
            you are not a manager, journalist, etc., is acceptable.
          </p>
          <div class="row">
            <div class="column">
              <label for="social">
                <strong>LinkedIn, Twitter, etc.</strong>
              </label>
              <input
                aria-describedby="social-description"
                placeholder="linkedin.com/in/john.doe"
                id="social"
                required
                name="social_media_1"
              />
            </div>
            <div class="column">
              <label for="social-2">
                <strong>GitHub, Instagram, Blog</strong>
              </label>
              <input
                aria-describedby="social-description"
                placeholder="github.com/john.doe"
                id="social-2"
                required
                name="social_media_2"
              />
            </div>
          </div>
        </fieldset>

        <div class="column">
          <label for="company_name">
            <strong>Company Name:</strong>
          </label>
          <p id="company_name-description">
            Including a company name helps us vet you.
          </p>
          <input
            aria-describedby="company_name-description"
            id="company_name"
            name="company_name"
            required
            placeholder="ACME Inc."
          />
        </div>

        <div class="column">
          <label for="contacts-comments">
            <strong>Additional Comments</strong> (optional):
          </label>
          <p id="contacts-comments-description">
            Please include any additional details regarding your contact
            information.
          </p>
          <textarea
            aria-describedby="contacts-comments-description"
            id="contacts-comments"
            maxlength="2000"
            name="contacts-comments"
          />
        </div>

        <div class="column">
          <label for="human-referrer">
            <strong>How Did You Hear About Us?</strong> (optional):
          </label>
          <p id="human-referrer-description">
            Including a referrer from an existing member can be a good way to
            get into Slack if you lack a social media presence.
            <br />
            Also, please be specific! If you found us through a search, don't just say
            "Google" (it's unclear if you mean the company or the search
            engine).
          </p>
          <input
            aria-describedby="human-referrer-description"
            id="human-referrer"
            type="text"
            name="human-referrer"
          />
        </div>

        <div class="column">
          <label for="nearby-chapter">
            <strong>Do you live or work near an existing chapter?</strong>{" "}
            (optional):
          </label>
          <p id="nearby-chapter-description">
            This helps us connect you with local organizing efforts. If there
            isn't already a chapter in your area, we'd love to chat with you
            about starting one!
          </p>
          <select
            aria-describedby="nearby-chapter-description"
            id="nearby-chapter"
            name="nearby-chapter"
          >
            <option value="">Select a chapter</option>
            <option value="want-to-start">
              I want to help start a chapter
            </option>
            {chapterOptions}
          </select>
        </div>

        <div>
          <div>
            <input
              aria-describedby="is-manager-description"
              id="is-manager"
              type="checkbox"
              name="is-manager"
              value="yes"
              style="margin-right: 8px;"
            />
            <label for="is-manager">
              <strong>Are you a manager with hiring or firing power?</strong>
            </label>
          </div>
          <p id="is-manager-description">
            Note: for security reasons, managers won't be added to our internal
            channels.
          </p>
        </div>

        <div>
          <input
            id="outreach"
            type="checkbox"
            name="outreach"
            value="wants-outreach"
            style="margin-right: 8px;"
          />
          <label for="outreach">
            <strong>
              Are you interested in 1:1 outreach from someone in TWC?
            </strong>{" "}
            (optional)
          </label>
        </div>

        <fieldset id="outreach-details">
          <legend>
            <strong>Request a 1-on-1 with Tech Workers Coalition</strong>
          </legend>
          <div class="column" style="gap: var(--space-s);">
            <p>
              Tell us how to reach you and what you're interested in, and we'll
              get in touch to schedule a 1-on-1 chat. We'll use the email
              address you entered above unless you tell us otherwise.
            </p>

            <div class="row">
              <div class="column">
                <label for="phone">
                  <strong>Phone number</strong> (optional):
                </label>
                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  autocomplete="tel"
                  placeholder="+1 555 555 5555"
                />
              </div>
              <div class="column">
                <label for="Contact_Preference">
                  <strong>How do you prefer to be contacted?</strong>{" "}
                  (optional):
                </label>
                <select id="Contact_Preference" name="Contact_Preference">
                  <option value="Email">Email</option>
                  <option value="Phone">Phone</option>
                  <option value="TWC Slack">TWC Slack</option>
                </select>
              </div>
            </div>

            <fieldset>
              <legend>
                <strong>How would you like to get involved?</strong> (optional):
              </legend>
              <div class="column">
                <label>
                  <input
                    type="checkbox"
                    name="Involved_Preference[]"
                    value="Local chapter - support local community or start new chapter"
                    style="margin-right: 8px;"
                  />
                  Local chapter - support local community or start new chapter
                </label>
                <label>
                  <input
                    type="checkbox"
                    name="Involved_Preference[]"
                    value="Finance - fundraising and managing budget"
                    style="margin-right: 8px;"
                  />
                  Finance - fundraising and managing budget
                </label>
                <label>
                  <input
                    type="checkbox"
                    name="Involved_Preference[]"
                    value="Infrastructure - website and automations"
                    style="margin-right: 8px;"
                  />
                  Infrastructure - website and automations
                </label>
                <label>
                  <input
                    type="checkbox"
                    name="Involved_Preference[]"
                    value="Onboarding - onboarding &amp; retention"
                    style="margin-right: 8px;"
                  />
                  Onboarding - onboarding &amp; retention
                </label>
                <label>
                  <input
                    type="checkbox"
                    name="Involved_Preference[]"
                    value="Trainings/Digital Events - organizing training &amp; political education"
                    style="margin-right: 8px;"
                  />
                  Trainings/Digital Events - organizing training &amp; political
                  education
                </label>
                <label>
                  <input
                    type="checkbox"
                    name="Involved_Preference[]"
                    value="Comms - social media and newsletter and blog"
                    style="margin-right: 8px;"
                  />
                  Comms - social media and newsletter and blog
                </label>
                <label>
                  <input
                    type="checkbox"
                    name="Involved_Preference[]"
                    value="Building community - hosting virtual events &amp; ways to socialize"
                    style="margin-right: 8px;"
                  />
                  Building community - hosting virtual events &amp; ways to
                  socialize
                </label>
                <label>
                  <input
                    type="checkbox"
                    name="Involved_Preference[]"
                    value="Something else - let us know in the questions box!"
                    style="margin-right: 8px;"
                  />
                  Something else - let us know in the questions box!
                </label>
              </div>
            </fieldset>

            <div class="column">
              <label for="past-experience">
                <strong>
                  What labor or political organizing experience do you have, if
                  any?
                </strong>{" "}
                (optional):
              </label>
              <textarea
                id="past-experience"
                maxlength="2000"
                name="past-experience"
              />
            </div>

            <div class="column">
              <label for="further-questions">
                <strong>
                  What questions do you have about Tech Workers Coalition?
                </strong>{" "}
                (optional):
              </label>
              <textarea
                id="further-questions"
                maxlength="2000"
                name="further-questions"
              />
            </div>
          </div>
        </fieldset>

        <input type="submit" value="Submit" />
      </form>
      <p>
        <em>
          Our policy and practices for using and managing data are described in
          our <a href="/data-policy">data transparency policy</a>.
        </em>
      </p>
      <script src="/assets/js/subscribe.js" defer></script>
    </main>
  );
};
