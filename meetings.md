# Standup Meetings

## 2/11/2026
- We came in and we discussed what to do to make the deployment work with the teacher. Then, we made a plan for Sprint 1, and decided how everything should be organized. 
- We stopped our Sprint 1 progression to focus on deployment and make sure it works. Worst case scenario, we have to change the Tech Stack to make it compatible with Azure deployment. 
- We discussed trying to create a new fresh web app and see if we're able to deploy it. 
- Elias: Continue the Sprint Planning by documenting the meetings, help fix the CI and deployment problems for our proof of concept.
- Abdelalim: Create the fresh web app and test it with deployment, fix the CI and deployment problems for our proof of concept
- Hasani: Continue fixing the CI and deployment problems for our proof of concept.

## 2/16/2026
- We were finally able to deploy our proof of concept, but we had database issues where we could not add users to the database.
- We were then trying to debug that so we can move on with sprint 1
- Elias: Continue the Sprint Planning by documenting the meetings, help fix the CI and deployment problems for our proof of concept.
- Abdelalim: Help hasani with deployment by inspecting logs and testing the deployed app as we go (since its on Abdel's web service)
- Hasani: Continue fixing the CI and deployment problems for our proof of concept.

## 2/18/2026
- Now that PoC was done, we were able to start making progress with sprint 1. We previously separated the tasks and we all started implementing our feature.
- Elias: working on the game catalogue feature with filters and search bars
- Abdelalim: implement the authentication using google oauth
- Hasani: working on the profile page after finishing seeding the database

## 2/19/2026
- We had every feature ready, however we didnt merge them into sprint1 yet. 
- We are expecting to run into many merge conflicts and issues with the deployment as well since we are using the ci file from our PoC.
- Elias: merging his catalogue branch and commenting other merge requests
- Abdelalim: implementing the ci file and debugging it, merging auth branch
- Hasani: merging the profile page, fixing ci, and commenting other merge requests

## 2/20/2026
- We had a deployed website, but we ran into many issues late during the process. We discussed how to make sure we are following the agile recommended work flow.
- We also discussed what we are missing from sprint one and how to prepare for sprint 2.
- We also discussed what we were each going to do before the deadline
- Elias: writing tests for his catalogue feature/routes (to be discussed still)
- Abdelalim: writing tests for the google auth and (stretch goal maybe) storing the user properly on the db using google auth
- Hasani: writing tests for the profile/routes Merging his Gemini Question feature.  

## 2/21/2026
- We added the final touches to our project to submit merge all our tests. We factored some code to be more readable as we also discussed today.

- Elias refactor his catalogue so it's not one big file as we discussed today Merged tests

- Hasani, we factored his question feature code in the same way as discussed Merged tests

- Abdelalim Merged Auth test

<<<<<<< meetings.md
## 2/25/2026
- We discussed the next tasks that we had to do for this sprint.
- We also discussed what to fix from the previous sprint.

- Elias: improve on the catalogue like showing a dropdown instead of text fields on filter options, etc

- Hasani: find a movie dataset and look into the recommendation system using gemeni

- Abdelalim: add the user to the db after signin in, and show user info on profile page

## 2/27/2026
- Now that we have the improved catalogue ready and user profile ready, we then discussed how we go about implementing the recommendation and the community page.
- 

- Elias: fix errors with the catalogue, merge his branch

- Hasani: seeding the db with new movie dataset, work on the recommendation system

- Abdelalim: fixing build errors with the profile and merging the branch

## 3/2/2026
- We discussed the bugs that the team encountered, which were mostly unimplemented features or out of sync prisma schema issue. We also discussed the progress that each teammate has made and how far we each were in each of our feature.

- Elias: improving the sorting and filtering on the catalogue page
- Hasani: seeded the db for movies, found Anime dataset that we might use
- Abdelalim: start working on the startQuiz feature

## 3/4/2026
- We discussed how far we are and what do we have to get done in this sprint (fixing our issue board, assigning bug reports, etc). We got a hard warning from the teacher to fix our agile workfow. From now, we will be updating the issue board more frequenlty and be more active on git.

- Elias: implement quiz for each game
- Hasani: implement the movie recommendation system 
- Abdelalim: finish client-side of the start quiz feature

## 3/6/2026
- We talked about ideas for Sprint three and what we had left for the rest of Sprint two.

- Elias: clean up the issue board
- Hasani: deploy a development app service (with Abdel)
- Abdelalim: deploy a development app service (with Hasani)
