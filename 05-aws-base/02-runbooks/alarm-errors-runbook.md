# Runbook: suarch-lab-errors-over-0 alarm

## Trigger
- Channel SNS email
- Alarm name: "suarch-lab-errors-over-0"
- Condition errors > 0

## What this alarm means
- The metric count total errors.
- If the log show 1 error, SNS notifies.
- It dont trigger an action, SNS only.
- In this lab a manual test ERROR line also fires it — not necessarily a real outage.

## First checks (in order)
- Read the SNS email
- CloudWatch, Alarms. Confirm state "In Alarm"
- History tab, confirm OK → In alarm timestamp + SNS line
- Logs Insights, find the triggering ERROR line
- Recent changes in that window: PR/merge, test, etc.
- Classify, test vs real service error
- Cost sanity. Budget is fine

## Finding the actual error in logs
```
SOURCE "arn:aws:logs:eu-north-1:516982327142:log-group:/suarch/lab" START=-1h END=0s |
fields @timestamp, @message
| filter @message like /ERROR/
| sort @timestamp desc
| limit 20
```
- It filters logs
- Expected result: triggering line(s), timestamp + message
- Retention 1 day: copy timestamp + message before auto-delete

## If it is real vs false alarm
- False/test: message says test/manual, no repeats, alarm back to OK in following periods
- Real: error from a real service path, repeats or grows
- Rule: classify from the log message + timestamp + count trend, never from the email alone

## Escalation / stop conditions
- Real + repeating → notify service owner, preserve logs (retention!), fix-forward (PR) or revert the change
- Unknown source → stop making changes, keep evidence, escalate with timestamp + message + alarm history
- False/test → record it, no action; alarm returns to OK on its own