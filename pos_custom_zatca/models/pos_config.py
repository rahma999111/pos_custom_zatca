from odoo import models, fields

class PosConfig(models.Model):
    _inherit = 'pos.config'

    custom_logo = fields.Binary(string="لوجو نقطة البيع المخصص")
    custom_seller_name = fields.Char(string="اسم البائع (للزكاة)", help="اسم الشركة أو الفرع كما هو مسجل في هيئة الزكاة")
    custom_vat = fields.Char(string="الرقم الضريبي الخاص بالنقطة (للزكاة)")