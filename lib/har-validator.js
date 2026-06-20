'use strict'

function isObject (obj) {
  return obj !== null && typeof obj === 'object' && !Array.isArray(obj)
}

function isString (str) {
  return typeof str === 'string'
}

function hasNameValuePairs (arr) {
  return arr.every(function (pair) {
    return isObject(pair) && isString(pair.name) && Object.prototype.hasOwnProperty.call(pair, 'value')
  })
}

function hasPostDataParams (arr) {
  return arr.every(function (pair) {
    return isObject(pair) && isString(pair.name) &&
      (Object.prototype.hasOwnProperty.call(pair, 'value') ||
      isString(pair.fileName) ||
      isString(pair.contentType))
  })
}

function request (har) {
  if (!isObject(har)) {
    return false
  }

  if (har.method !== undefined && !isString(har.method)) {
    return false
  }

  if (har.url !== undefined && !isString(har.url)) {
    return false
  }

  if (har.httpVersion !== undefined && !isString(har.httpVersion)) {
    return false
  }

  if (har.queryString !== undefined && (!Array.isArray(har.queryString) || !hasNameValuePairs(har.queryString))) {
    return false
  }

  if (har.headers !== undefined && (!Array.isArray(har.headers) || !hasNameValuePairs(har.headers))) {
    return false
  }

  if (har.cookies !== undefined && (!Array.isArray(har.cookies) || !hasNameValuePairs(har.cookies))) {
    return false
  }

  if (har.postData !== undefined) {
    if (!isObject(har.postData)) {
      return false
    }
    if (har.postData.mimeType !== undefined && !isString(har.postData.mimeType)) {
      return false
    }
    if (har.postData.text !== undefined && !isString(har.postData.text)) {
      return false
    }
    if (har.postData.params !== undefined && (!Array.isArray(har.postData.params) || !hasPostDataParams(har.postData.params))) {
      return false
    }
  }

  return true
}

exports.request = request
