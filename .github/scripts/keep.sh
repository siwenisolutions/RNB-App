# Saves the results of a test run on a branch of their own.
mkdir -p shots; cd shots; git init -q --object-format=sha256 -b "$1"; git add .
git -c user.name=app-tests -c user.email=actions@github.com commit -qm "Results for $GITHUB_SHA"
git push -qf "https://x-access-token:$GH_TOKEN@github.com/$GITHUB_REPOSITORY.git" "$1"
