#!/usr/bin/env bash
set -euo pipefail

usage() {
    cat >&2 <<'EOF'
Usage:
  review-threads.sh list <owner> <repo> <pr>
  review-threads.sh read <thread-id>
  review-threads.sh reply <thread-id> <body-file>
  review-threads.sh resolve <thread-id>
EOF
    exit 64
}

[[ $# -gt 0 ]] || usage
action="$1"
shift

case "$action" in
    list)
        [[ $# -eq 3 ]] || usage

        gh api graphql --paginate --slurp \
            -f owner="$1" \
            -f repo="$2" \
            -F pr="$3" \
            -f query='
                query(
                    $owner: String!,
                    $repo: String!,
                    $pr: Int!,
                    $endCursor: String
                ) {
                    repository(owner: $owner, name: $repo) {
                        pullRequest(number: $pr) {
                            reviewThreads(first: 100, after: $endCursor) {
                                pageInfo {
                                    hasNextPage
                                    endCursor
                                }
                                nodes {
                                    id
                                    isResolved
                                    isOutdated
                                    path
                                    line
                                }
                            }
                        }
                    }
                }'
        ;;

    read)
        [[ $# -eq 1 ]] || usage

        gh api graphql --paginate --slurp \
            -f id="$1" \
            -f query='
                query($id: ID!, $endCursor: String) {
                    node(id: $id) {
                        ... on PullRequestReviewThread {
                            id
                            isResolved
                            isOutdated
                            comments(first: 100, after: $endCursor) {
                                pageInfo {
                                    hasNextPage
                                    endCursor
                                }
                                nodes {
                                    author { login }
                                    body
                                    url
                                    createdAt
                                }
                            }
                        }
                    }
                }'
        ;;

    reply)
        [[ $# -eq 2 && -f "$2" && -s "$2" ]] || usage

        gh api graphql \
            -f id="$1" \
            -F "body=@$2" \
            -f query='
                mutation($id: ID!, $body: String!) {
                    addPullRequestReviewThreadReply(input: {
                        pullRequestReviewThreadId: $id
                        body: $body
                    }) {
                        comment { url }
                    }
                }'
        ;;

    resolve)
        [[ $# -eq 1 ]] || usage

        gh api graphql \
            -f id="$1" \
            -f query='
                mutation($id: ID!) {
                    resolveReviewThread(input: {
                        threadId: $id
                    }) {
                        thread { id isResolved }
                    }
                }'
        ;;

    *)
        usage
        ;;
esac
