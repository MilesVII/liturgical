use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct NotificationParams {
  pub start: i64,
  pub days: i32,
  pub title: String,
  pub body: String,
  pub id: i32
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CancelParams {
  pub id: i32
}
