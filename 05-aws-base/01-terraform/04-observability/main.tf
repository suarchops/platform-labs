provider "aws" {
  region  = "eu-north-1"
  profile = "lab"
}

resource "aws_cloudwatch_log_group" "lab" {
  name              = "/suarch/lab"
  retention_in_days = 1
  tags = {
    Name        = "suarch-lab-logs"
    Environment = "lab"
    Project     = "platform-labs"
    ManagedBy   = "terraform"
  }
}

resource "aws_sns_topic" "lab" {
  name = "suarch-lab-alerts"
  tags = {
    Name        = "suarch-lab-alerts"
    Environment = "lab"
    Project     = "platform-labs"
    ManagedBy   = "terraform"
  }
}

resource "aws_sns_topic_subscription" "lab_email" {
  topic_arn = aws_sns_topic.lab.arn
  protocol  = "email"
  endpoint  = "arnold5233@gmail.com"
}

resource "aws_cloudwatch_log_metric_filter" "errors" {
  name           = "suarch-lab-errors"
  log_group_name = aws_cloudwatch_log_group.lab.name
  pattern        = "ERROR"
  metric_transformation {
    name      = "errors_total"
    namespace = "suarch/lab"
    value     = "1"
  }
}

resource "aws_cloudwatch_metric_alarm" "errors" {
  alarm_name          = "suarch-lab-errors-over-0"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 1
  metric_name         = "errors_total"
  namespace           = "suarch/lab"
  period              = 300
  statistic           = "Sum"
  threshold           = 0
  alarm_description   = "Any ERROR in lab logs, test with: logger ERROR test"
  alarm_actions       = [aws_sns_topic.lab.arn]
  treat_missing_data  = "notBreaching"
  tags = {
    Name        = "suarch-lab-errors-over-0"
    Environment = "lab"
    Project     = "platform-labs"
    ManagedBy   = "terraform"
  }
}

resource "aws_cloudwatch_dashboard" "lab" {
  dashboard_name = "suarch-lab-overview"
  dashboard_body = jsonencode({
    widgets = [
      {
        type   = "log"
        x      = 0
        y      = 0
        width  = 24
        height = 6
        properties = {
          query  = "SOURCE '/suarch/lab' | fields @timestamp, @message\n| filter @message like /ERROR/\n| sort @timestamp desc\n| limit 20"
          region = "eu-north-1"
          title  = "Lab ERRORs (20 latest)"
        }
      },
      {
        type   = "metric"
        x      = 0
        y      = 6
        width  = 24
        height = 6
        properties = {
          metrics = [["suarch/lab", "errors_total"]]
          region  = "eu-north-1"
          title   = "errors_total sum 5min"
          stat    = "Sum"
          period  = 300
        }
      }
    ]
  })
}