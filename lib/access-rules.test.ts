import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isAdminEmail, lessonAccess } from "./access-rules";

describe("lessonAccess", () => {
  it("未登录时全部 locked", () => {
    assert.equal(lessonAccess({ loggedIn: false, inviteValid: false }, true), "locked");
    assert.equal(lessonAccess({ loggedIn: false, inviteValid: false }, false), "locked");
  });

  it("已登录无邀请码时仅第一节 full", () => {
    const viewer = { loggedIn: true, inviteValid: false };
    assert.equal(lessonAccess(viewer, true), "full");
    assert.equal(lessonAccess(viewer, false), "locked");
  });

  it("有效邀请码时全部 full", () => {
    const viewer = { loggedIn: true, inviteValid: true };
    assert.equal(lessonAccess(viewer, true), "full");
    assert.equal(lessonAccess(viewer, false), "full");
  });
});

describe("isAdminEmail", () => {
  it("命中白名单（忽略大小写与空格）", () => {
    assert.equal(isAdminEmail("Admin@Example.com", " admin@example.com,other@test.com "), true);
  });

  it("未命中或空邮箱返回 false", () => {
    assert.equal(isAdminEmail("user@test.com", "admin@example.com"), false);
    assert.equal(isAdminEmail(null, "admin@example.com"), false);
    assert.equal(isAdminEmail(undefined, ""), false);
  });
});
