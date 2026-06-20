/* eslint-disable n/no-deprecated-api */
'use strict'

var crypto = require('crypto')
var parse = require('url').parse

var keys = [
  'acl',
  'location',
  'logging',
  'notification',
  'partNumber',
  'policy',
  'requestPayment',
  'torrent',
  'uploadId',
  'uploads',
  'versionId',
  'versioning',
  'versions',
  'website'
]

function authorization (options) {
  return 'AWS ' + options.key + ':' + sign(options)
}

function hmacSha1 (options) {
  return crypto.createHmac('sha1', options.secret).update(options.message).digest('base64')
}

function sign (options) {
  options.message = stringToSign(options)
  return hmacSha1(options)
}

function signQuery (options) {
  options.message = queryStringToSign(options)
  return hmacSha1(options)
}

function stringToSign (options) {
  var headers = options.amazonHeaders || ''
  if (headers) headers += '\n'
  var r = [
    options.verb,
    options.md5,
    options.contentType,
    options.date ? options.date.toUTCString() : '',
    headers + options.resource
  ]
  return r.join('\n')
}

function queryStringToSign (options) {
  return 'GET\n\n\n' + options.date + '\n' + options.resource
}

function canonicalizeHeaders (headers) {
  var buf = []
  var fields = Object.keys(headers)
  for (var i = 0, len = fields.length; i < len; ++i) {
    var field = fields[i]
    var val = headers[field]
    field = field.toLowerCase()
    if (field.indexOf('x-amz') !== 0) continue
    buf.push(field + ':' + val)
  }
  return buf.sort().join('\n')
}

function canonicalizeResource (resource) {
  var url = parse(resource, true)
  var path = url.pathname
  var buf = []

  Object.keys(url.query).forEach(function (key) {
    if (keys.indexOf(key) === -1) return
    var val = url.query[key] === '' ? '' : '=' + encodeURIComponent(url.query[key])
    buf.push(key + val)
  })

  return path + (buf.length ? '?' + buf.sort().join('&') : '')
}

module.exports = authorization
module.exports.authorization = authorization
module.exports.hmacSha1 = hmacSha1
module.exports.sign = sign
module.exports.signQuery = signQuery
module.exports.stringToSign = stringToSign
module.exports.queryStringToSign = queryStringToSign
module.exports.canonicalizeHeaders = canonicalizeHeaders
module.exports.canonicalizeResource = canonicalizeResource
