/** @odoo-module */
import { PosOrder } from "@point_of_sale/app/models/pos_order";
import { patch } from "@web/core/utils/patch";

patch(PosOrder.prototype, {
    export_for_printing(baseUrl, headerData) {
        const receipt = super.export_for_printing(...arguments);
        const posConfig = this.config_id || (this.models && this.models['pos.config'] ? this.models['pos.config'].getFirst() : null) || this.pos?.config || {};
        
        // جلب الإعدادات بأمان تام بدون المساس بالمنتجات
        receipt.custom_logo = posConfig.custom_logo || false;
        receipt.custom_seller_name = posConfig.custom_seller_name || false;
        receipt.custom_vat = posConfig.custom_vat || false;
        receipt.pos_name = posConfig.name || false;
        receipt.pos_phone = posConfig.phone || posConfig.mobile || (headerData && headerData.company ? headerData.company.phone : false);
        
        const companyName = (headerData && headerData.company) ? headerData.company.name : '';
        const companyVat = (headerData && headerData.company) ? headerData.company.vat : '';

        // تجهيز أرقام آمنة للزكاة ولتجنب خطأ toFixed (الصورة 282)
        receipt.calc_total = parseFloat(receipt.amount_total || receipt.total_with_tax || 0);
        receipt.calc_tax = parseFloat(receipt.amount_tax || receipt.total_tax || 0);
        receipt.calc_subtotal = parseFloat(receipt.total_without_tax || (receipt.calc_total - receipt.calc_tax)) || 0;

        // توليد كود الزكاة
        const seller = receipt.custom_seller_name || companyName || 'اسم الشركة';
        const vat = receipt.custom_vat || companyVat || '000000000000000';

        if (seller && vat) {
            const timestamp = new Date().toISOString(); 
            receipt.zatca_qr_code = this.generateZatcaQR(
                seller,
                vat,
                timestamp,
                receipt.calc_total.toFixed(2),
                receipt.calc_tax.toFixed(2)
            );
        }
        return receipt;
    },

    generateZatcaQR(seller, vat, timestamp, total, tax) {
        const toBuffer = (val) => new TextEncoder().encode(String(val));
        const toHexStr = (tag, value) => {
            const valBuf = toBuffer(value);
            let hex = tag.toString(16).padStart(2, '0') + valBuf.length.toString(16).padStart(2, '0');
            for (let i = 0; i < valBuf.length; i++) {
                hex += valBuf[i].toString(16).padStart(2, '0');
            }
            return hex;
        };

        let hexString = toHexStr(1, seller) +
                        toHexStr(2, vat) +
                        toHexStr(3, timestamp) +
                        toHexStr(4, total) +
                        toHexStr(5, tax);

        const hexArray = hexString.match(/\w{2}/g).map(a => parseInt(a, 16));
        return btoa(String.fromCharCode.apply(null, hexArray));
    }
});