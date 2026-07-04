{
    'name': 'POS Custom ZATCA Settings',
    'version': '18.0.6.0.0',
    'summary': 'إعدادات مخصصة لكل نقطة بيع مع دعم فاتورة الزكاة والدخل (ZATCA QR)',
    'depends': ['point_of_sale'],
    'data': [
        'views/pos_config_view.xml',
    ],
    'assets': {
        'point_of_sale._assets_pos': [
            'pos_custom_zatca/static/src/js/pos_zatca.js',
            'pos_custom_zatca/static/src/xml/pos_receipt.xml',
        ],
    },
    'installable': True,
    'license': 'LGPL-3',
}